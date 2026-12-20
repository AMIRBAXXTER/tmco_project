from datetime import timedelta

from django.contrib import admin
from django.core.exceptions import PermissionDenied
from django.db.models import Count
from django.template.response import TemplateResponse
from django.utils import timezone

from .models import BusinessCardEvent


@admin.register(BusinessCardEvent)
class BusinessCardEventAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "event_type",
        "created_at",
    )

    list_filter = (
        "event_type",
        "created_at",
    )

    readonly_fields = (
        "id",
        "event_type",
        "created_at",
    )

    ordering = ("-created_at",)

    date_hierarchy = "created_at"

    list_per_page = 50

    actions = None

    # -----------------------------
    # Permissions
    # -----------------------------

    def has_view_permission(self, request, obj=None):
        return request.user.has_perm(
            "BusinessCardApp.view_businesscard_analytics"
        )

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False

    # -----------------------------
    # Analytics Dashboard
    # -----------------------------

    def changelist_view(self, request, extra_context=None):

        if not self.has_view_permission(request):
            raise PermissionDenied

        period = request.GET.get("period", "all")

        valid_periods = [
            "all",
            "today",
            "7days",
            "30days",
        ]

        if period not in valid_periods:
            period = "all"

        now = timezone.now()

        queryset = self.get_queryset(request)

        # -----------------------------
        # Date filtering
        # -----------------------------

        if period == "today":

            start_date = timezone.localtime(now).replace(
                hour=0,
                minute=0,
                second=0,
                microsecond=0,
            )

            queryset = queryset.filter(
                created_at__gte=start_date
            )

        elif period == "7days":

            queryset = queryset.filter(
                created_at__gte=now - timedelta(days=7)
            )

        elif period == "30days":

            queryset = queryset.filter(
                created_at__gte=now - timedelta(days=30)
            )

        # -----------------------------
        # Aggregate events
        # -----------------------------

        results = (
            queryset
            .order_by()
            .values("event_type")
            .annotate(total=Count("id"))
        )

        counts = {
            item["event_type"]: item["total"]
            for item in results
        }

        page_views = counts.get("page_view", 0)

        myket_clicks = counts.get("myket_click", 0)

        bazaar_clicks = counts.get("bazaar_click", 0)

        direct_clicks = counts.get("direct_click", 0)

        sibapp_clicks = counts.get("sibapp_click", 0)

        android_clicks = (
            myket_clicks
            + bazaar_clicks
            + direct_clicks
        )

        ios_clicks = sibapp_clicks

        total_download_clicks = (
            android_clicks + ios_clicks
        )

        click_rate = (
            round(
                total_download_clicks / page_views * 100,
                2
            )
            if page_views
            else 0
        )

        # -----------------------------
        # Download sources
        # -----------------------------

        sources = [
            {
                "name": "مایکت",
                "platform": "Android",
                "count": myket_clicks,
                "color": "#036fd0",
            },
            {
                "name": "کافه بازار",
                "platform": "Android",
                "count": bazaar_clicks,
                "color": "#16a34a",
            },
            {
                "name": "دانلود مستقیم",
                "platform": "Android",
                "count": direct_clicks,
                "color": "#3c9bd8",
            },
            {
                "name": "سیب اپ",
                "platform": "iOS",
                "count": sibapp_clicks,
                "color": "#414042",
            },
        ]

        for source in sources:

            source["percentage"] = (
                round(
                    source["count"]
                    / total_download_clicks * 100,
                    2
                )
                if total_download_clicks
                else 0
            )

        # -----------------------------
        # Recent events
        # -----------------------------

        recent_events = queryset.order_by(
            "-created_at"
        )[:20]

        # -----------------------------
        # Template context
        # -----------------------------

        context = {
            **self.admin_site.each_context(request),

            "title": "داشبورد آمار اتکت دیجیتال",

            "opts": self.model._meta,

            "period": period,

            "page_views": page_views,

            "android_clicks": android_clicks,

            "ios_clicks": ios_clicks,

            "total_download_clicks": total_download_clicks,

            "click_rate": click_rate,

            "sources": sources,

            "recent_events": recent_events,

            "last_updated": now,
        }

        if extra_context:
            context.update(extra_context)

        return TemplateResponse(
            request,
            "admin/business_card/dashboard.html",
            context,
        )