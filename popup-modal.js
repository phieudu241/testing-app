/**
 * popup-modal.js
 * Provides showAlert() and showConfirm() as styled HTML popups.
 * Replaces native browser alert() / confirm() across all pages.
 *
 * API:
 *   showAlert("message")                   -> Promise<void>
 *   showConfirm("message").then(ok => ...) -> Promise<boolean>
 */
(function () {
  if (!document.getElementById("pm-styles")) {
    var style = document.createElement("style");
    style.id = "pm-styles";
    style.textContent =
      ".pm-overlay{" +
        "position:fixed;inset:0;background:rgba(0,0,0,0.45);" +
        "display:flex;align-items:center;justify-content:center;" +
        "z-index:99999;animation:pm-fadein 0.15s ease;" +
      "}" +
      "@keyframes pm-fadein{from{opacity:0}to{opacity:1}}" +
      ".pm-dialog{" +
        "background:#fff;border-radius:10px;" +
        "box-shadow:0 8px 30px rgba(0,0,0,0.22);" +
        "min-width:320px;max-width:480px;width:90%;" +
        "overflow:hidden;font-family:Arial,sans-serif;" +
        "animation:pm-slidein 0.18s ease;" +
      "}" +
      "@keyframes pm-slidein{" +
        "from{transform:translateY(-18px);opacity:0}" +
        "to{transform:translateY(0);opacity:1}" +
      "}" +
      ".pm-header{display:flex;align-items:center;gap:10px;padding:14px 20px;}" +
      ".pm-header-alert{background:#007bff}" +
      ".pm-header-confirm{background:#e67e22}" +
      ".pm-header-icon{font-size:20px}" +
      ".pm-header-title{font-size:15px;font-weight:bold;color:#fff;margin:0}" +
      ".pm-body{" +
        "padding:20px 24px;font-size:14px;color:#333;" +
        "line-height:1.6;word-break:break-word;" +
      "}" +
      ".pm-footer{" +
        "padding:10px 20px;display:flex;justify-content:flex-end;" +
        "gap:10px;border-top:1px solid #e9ecef;background:#f8f9fa;" +
      "}" +
      ".pm-btn{" +
        "padding:8px 22px;border:none;border-radius:5px;" +
        "font-size:14px;font-weight:bold;cursor:pointer;" +
        "transition:background 0.2s,transform 0.1s;" +
      "}" +
      ".pm-btn:active{transform:scale(0.97)}" +
      ".pm-btn-ok{background:#007bff;color:#fff}" +
      ".pm-btn-ok:hover{background:#0056b3}" +
      ".pm-btn-yes{background:#e67e22;color:#fff}" +
      ".pm-btn-yes:hover{background:#ca6f1e}" +
      ".pm-btn-cancel{background:#6c757d;color:#fff}" +
      ".pm-btn-cancel:hover{background:#545b62}";
    document.head.appendChild(style);
  }

  function createModal(type, message) {
    return new Promise(function (resolve) {
      var isConfirm = type === "confirm";
      var overlay = document.createElement("div");
      overlay.className = "pm-overlay";

      var confirmBtns =
        "<button class='pm-btn pm-btn-cancel' id='pm-cancel'>Cancel</button>" +
        "<button class='pm-btn pm-btn-yes' id='pm-ok'>OK</button>";
      var alertBtn =
        "<button class='pm-btn pm-btn-ok' id='pm-ok'>OK</button>";

      overlay.innerHTML =
        "<div class='pm-dialog' role='dialog' aria-modal='true'>" +
          "<div class='pm-header " + (isConfirm ? "pm-header-confirm" : "pm-header-alert") + "'>" +
            "<span class='pm-header-icon'>" + (isConfirm ? "&#9888;" : "&#8505;") + "</span>" +
            "<p class='pm-header-title'>" +
              (isConfirm ? "Xác nhận" : "Thông báo") +
            "</p>" +
          "</div>" +
          "<div class='pm-body'>" + message + "</div>" +
          "<div class='pm-footer'>" + (isConfirm ? confirmBtns : alertBtn) + "</div>" +
        "</div>";

      document.body.appendChild(overlay);

      var okBtn = overlay.querySelector("#pm-ok");
      var cancelBtn = overlay.querySelector("#pm-cancel");

      setTimeout(function () { if (okBtn) okBtn.focus(); }, 0);

      function close(result) {
        overlay.style.opacity = "0";
        overlay.style.transition = "opacity 0.1s";
        setTimeout(function () {
          if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
          resolve(result);
        }, 110);
      }

      okBtn.addEventListener("click", function () { close(true); });
      if (cancelBtn) {
        cancelBtn.addEventListener("click", function () { close(false); });
      }

      // Click backdrop to dismiss (alerts only)
      if (!isConfirm) {
        overlay.addEventListener("click", function (e) {
          if (e.target === overlay) close(true);
        });
      }

      // Keyboard: Enter = confirm, Escape = cancel/close
      overlay.addEventListener("keydown", function (e) {
        if (e.key === "Enter") close(true);
        if (e.key === "Escape") close(isConfirm ? false : true);
      });
    });
  }

  /**
   * Show an informational popup with an OK button.
   * @param {string} message
   * @returns {Promise<void>}
   */
  window.showAlert = function (message) {
    return createModal("alert", String(message));
  };

  /**
   * Show a confirmation popup with OK / Hủy buttons.
   * @param {string} message
   * @returns {Promise<boolean>} true = confirmed, false = cancelled
   */
  window.showConfirm = function (message) {
    return createModal("confirm", String(message));
  };
})();

