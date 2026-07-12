"""
Custom DRF renderers for ResumeForge.
"""

from rest_framework.renderers import JSONRenderer


class StandardJSONRenderer(JSONRenderer):
    """
    Consistent JSON response format.
    """

    def render(self, data, accepted_media_type=None, renderer_context=None):
        response = renderer_context.get("response", None)

        if response and response.status_code < 400:
            wrapped = {
                "status": "success",
                "data": data,
            }
            if isinstance(data, dict) and "count" in data:
                wrapped["meta"] = {
                    "count": data.get("count"),
                    "next": data.get("next"),
                    "previous": data.get("previous"),
                }
                wrapped["data"] = data.get("results", data)
        else:
            wrapped = data

        return super().render(wrapped, accepted_media_type, renderer_context)
