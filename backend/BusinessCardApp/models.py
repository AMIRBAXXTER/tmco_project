from django.db import models
from django.utils.translation import gettext_lazy as _


class BusinessCardEvent(models.Model):

    class EventType(models.TextChoices):
        PAGE_VIEW = "page_view", _("بازدید صفحه")
        MYKET_CLICK = "myket_click", _("کلیک مایکت")
        BAZAAR_CLICK = "bazaar_click", _("کلیک بازار")
        DIRECT_CLICK = "direct_click", _("کلیک دانلود مستقیم")
        SIBAPP_CLICK = "sibapp_click", _("کلیک سیب اپ")

    event_type = models.CharField(
        max_length=20,
        choices=EventType.choices,
        verbose_name=_("نوع رویداد"),
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
        db_index=True,
        verbose_name=_("زمان ثبت"),
    )

    class Meta:
        verbose_name = _("رویداد اتکت")
        verbose_name_plural = _("رویدادهای اتکت")

        ordering = ["-created_at"]

        indexes = [
            models.Index(
                fields=["event_type", "created_at"],
                name="bc_event_date_idx",
            ),
        ]

        permissions = [
            (
                "view_businesscard_analytics",
                "Can view business card analytics",
            ),
        ]

    def __str__(self):
        return f"{self.get_event_type_display()} - {self.created_at}"