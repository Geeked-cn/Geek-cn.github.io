(function() {
  var MusicPlayer = {
    init: function() {
      // MetingJS auto-initializes via <meting-js> custom element
      // Handle APlayer instance if present
      this.waitForAPlayer();
    },

    waitForAPlayer: function() {
      var self = this;

      // APlayer is loaded via CDN and creates window.APlayer
      // The <meting-js> element handles initialization
      var checkInterval = setInterval(function() {
        var metingEl = document.querySelector('meting-js');
        if (metingEl && metingEl.aplayer) {
          clearInterval(checkInterval);
          self.onAPlayerReady(metingEl.aplayer);
        }
      }, 500);

      // Timeout after 10 seconds
      setTimeout(function() {
        clearInterval(checkInterval);
      }, 10000);
    },

    onAPlayerReady: function(ap) {
      // Store reference
      window.__aplayer = ap;

      // Force playlist and lyrics to fold/close on startup
      // Use a small delay to ensure APlayer has fully initialized DOM
      var self = this;
      setTimeout(function() {
        if (ap.lrc) {
          ap.lrc.hide();
        }
        if (ap.list) {
          ap.list.close();
        }
      }, 200);

      // Handle volume from settings
      var savedVolume = localStorage.getItem('musicVolume');
      if (savedVolume !== null) {
        ap.volume(parseFloat(savedVolume));
      }

      ap.on('volumechange', function() {
        localStorage.setItem('musicVolume', ap.audio.volume);
      });

      // Auto-play on page load; browsers may block it, so catch the error
      // and play on first user interaction as fallback.
      var hasInteracted = false;
      function tryPlay() {
        if (hasInteracted) return;
        var playPromise = ap.play();
        if (playPromise !== undefined) {
          playPromise.catch(function() {
            // Autoplay was blocked — play on next user gesture
            document.addEventListener('click', function onFirstClick() {
              hasInteracted = true;
              document.removeEventListener('click', onFirstClick);
              ap.play();
            }, { once: true });
            document.addEventListener('touchstart', function onFirstTouch() {
              hasInteracted = true;
              document.removeEventListener('touchstart', onFirstTouch);
              ap.play();
            }, { once: true });
          });
        }
      }
      setTimeout(tryPlay, 600);
    }
  };

  window.MusicPlayer = MusicPlayer;
  document.addEventListener('DOMContentLoaded', function() {
    MusicPlayer.init();
  });
})();
