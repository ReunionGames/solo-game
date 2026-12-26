/* Chronicles of the Kingdom — Epic Journey Dormant Telemetry Stub (Build Plan v5)
   Flag defaults to false; zero network calls. */
(function () {
  'use strict';
  if (window.ckEpicTelemetry) return;
  window.ckEpicTelemetry = {
    enabled: false,
    track: function () { /* dormant: 0 network calls */ }
  };
})();
