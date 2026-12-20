from rest_framework.throttling import SimpleRateThrottle


class BusinessCardEventThrottle(SimpleRateThrottle):

    scope = "business_card_event"
    rate = "15/min"

    def get_cache_key(self, request, view):

        return self.cache_format % {
            "scope": self.scope,
            "ident": self.get_ident(request),
        }