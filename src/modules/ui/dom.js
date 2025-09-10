/**
 * DOM manipulation utilities for the BetterLyrics extension.
 * Handles lyrics rendering, scrolling, animations, and UI element management.
 *
 * @namespace BetterLyrics.DOM
 */
BetterLyrics.DOM = {
  /**
   * Creates or reuses the lyrics wrapper element and sets up scroll event handling.
   *
   * @returns {HTMLElement} The lyrics wrapper element
   */
  createLyricsWrapper: () => {
    const tabRenderer = document.querySelector(BetterLyrics.Constants.TAB_RENDERER_SELECTOR);

    tabRenderer.removeEventListener("scroll", BetterLyrics.Observer.scrollEventHandler);
    tabRenderer.addEventListener("scroll", BetterLyrics.Observer.scrollEventHandler);

    const existingWrapper = document.getElementById(BetterLyrics.Constants.LYRICS_WRAPPER_ID);

    if (existingWrapper) {
      existingWrapper.innerHTML = "";
      existingWrapper.style.top = "";
      existingWrapper.style.transition = "";
      return existingWrapper;
    }

    const wrapper = document.createElement("div");
    wrapper.id = BetterLyrics.Constants.LYRICS_WRAPPER_ID;
    tabRenderer.appendChild(wrapper);

    BetterLyrics.Utils.log(BetterLyrics.Constants.LYRICS_WRAPPER_CREATED_LOG);
    return wrapper;
  },

  /**
   * @param source : {string}
   * @param sourceHref : {string}
   */
  /**
   * Adds a footer with source attribution and action buttons to the lyrics container.
   *
   * @param {string} source - Source name for attribution
   * @param {string} sourceHref - URL for the source link
   * @param {string} song - Song title
   * @param {string} artist - Artist name
   * @param {string} album - Album name
   * @param {number} duration - Song duration in seconds
   */
  addFooter: (source, sourceHref, song, artist, album, duration) => {
    if (document.getElementsByClassName(BetterLyrics.Constants.FOOTER_CLASS).length !== 0) {
      document.getElementsByClassName(BetterLyrics.Constants.FOOTER_CLASS)[0].remove();
    }

    const lyricsElement = document.getElementsByClassName(BetterLyrics.Constants.LYRICS_CLASS)[0];
    const footer = document.createElement("div");
    footer.classList.add(BetterLyrics.Constants.FOOTER_CLASS);
    lyricsElement.appendChild(footer);
    BetterLyrics.DOM.createFooter(song, artist, album, duration);

    const footerLink = document.getElementById("betterLyricsFooterLink");
    source = source || "boidu.dev";
    sourceHref = sourceHref || "https://better-lyrics.boidu.dev/";
    footerLink.textContent = source;
    footerLink.href = sourceHref;
  },

  /**
   * Creates the footer elements including source link, Discord link, and add lyrics button.
   *
   * @param {string} song - Song title
   * @param {string} artist - Artist name
   * @param {string} album - Album name
   * @param {number} duration - Song duration in seconds
   */
  createFooter: (song, artist, album, duration) => {
    try {
      const footer = document.getElementsByClassName(BetterLyrics.Constants.FOOTER_CLASS)[0];
      footer.innerHTML = "";

      const footerContainer = document.createElement("div");
      footerContainer.className = `${BetterLyrics.Constants.FOOTER_CLASS}__container`;

      const footerImage = document.createElement("img");
      footerImage.src = "https://better-lyrics.boidu.dev/icon-512.png";
      footerImage.alt = "Better Lyrics Logo";
      footerImage.width = "20";
      footerImage.height = "20";

      footerContainer.appendChild(footerImage);
      footerContainer.appendChild(document.createTextNode("Source: "));

      const footerLink = document.createElement("a");
      footerLink.target = "_blank";
      footerLink.id = "betterLyricsFooterLink";

      footerContainer.appendChild(footerLink);

      const discordImage = document.createElement("img");
      discordImage.src = BetterLyrics.Constants.DISCORD_LOGO_SRC;
      discordImage.alt = "Better Lyrics Discord";
      discordImage.width = "20";
      discordImage.height = "20";

      const discordLink = document.createElement("a");
      discordLink.className = `${BetterLyrics.Constants.FOOTER_CLASS}__discord`;
      discordLink.href = BetterLyrics.Constants.DISCORD_INVITE_URL;
      discordLink.target = "_blank";

      discordLink.appendChild(discordImage);

      const addLyricsContainer = document.createElement("div");
      addLyricsContainer.className = `${BetterLyrics.Constants.FOOTER_CLASS}__container`;

      const addLyricsLink = document.createElement("a");
      const url = new URL(BetterLyrics.Constants.LRCLIB_UPLOAD_URL);
      if (song) url.searchParams.append("title", song);
      if (artist) url.searchParams.append("artist", artist);
      if (album) url.searchParams.append("album", album);
      if (duration) url.searchParams.append("duration", duration);
      footerLink.target = "_blank";
      addLyricsLink.href = url.toString();
      addLyricsLink.textContent = "Add Lyrics to LRCLib";
      addLyricsLink.target = "_blank";
      addLyricsLink.rel = "noreferrer noopener";
      addLyricsLink.style.height = "100%";

      addLyricsContainer.appendChild(addLyricsLink);

      // 添加悬浮歌词按钮
      const floatingLyricsContainer = document.createElement("div");
      floatingLyricsContainer.className = `${BetterLyrics.Constants.FOOTER_CLASS}__container`;

      const floatingLyricsButton = document.createElement("button");
      floatingLyricsButton.id = BetterLyrics.Constants.FLOATING_LYRICS_BUTTON_ID;
      floatingLyricsButton.className = BetterLyrics.Constants.FLOATING_LYRICS_BUTTON_CLASS;
      floatingLyricsButton.textContent = "悬浮歌词";
      floatingLyricsButton.title = "开启悬浮歌词窗口";
      floatingLyricsButton.addEventListener("click", () => {
        BetterLyrics.DOM.toggleFloatingLyrics();
      });

      floatingLyricsContainer.appendChild(floatingLyricsButton);

      footer.appendChild(footerContainer);
      footer.appendChild(addLyricsContainer);
      footer.appendChild(floatingLyricsContainer);
      footer.appendChild(discordLink);

      footer.removeAttribute("is-empty");
    } catch (_err) {
      BetterLyrics.Utils.log(BetterLyrics.Constants.FOOTER_NOT_VISIBLE_LOG);
    }
  },

  /**
   * Sets or removes RTL (right-to-left) attributes on layout elements.
   *
   * @param {boolean} isRtl - Whether to enable RTL layout
   */
  setRtlAttributes: isRtl => {
    const layout = document.getElementById("layout");
    const playerPage = document.getElementById("player-page");

    if (layout && playerPage) {
      if (isRtl) {
        layout.setAttribute(BetterLyrics.Constants.LYRICS_RTL_ATTR, "");
        playerPage.setAttribute(BetterLyrics.Constants.LYRICS_RTL_ATTR, "");
      } else {
        layout.removeAttribute(BetterLyrics.Constants.LYRICS_RTL_ATTR);
        playerPage.removeAttribute(BetterLyrics.Constants.LYRICS_RTL_ATTR);
      }
    }
  },
  loaderMayBeActive: false,
  /**
   * Renders and displays the loading spinner for lyrics fetching.
   */
  renderLoader: () => {
    BetterLyrics.DOM.cleanup();
    BetterLyrics.DOM.loaderMayBeActive = true;
    try {
      clearTimeout(BetterLyrics.App.loaderAnimationEndTimeout);
      const tabRenderer = document.querySelector(BetterLyrics.Constants.TAB_RENDERER_SELECTOR);
      let loaderWrapper = document.getElementById(BetterLyrics.Constants.LYRICS_LOADER_ID);
      if (!loaderWrapper) {
        loaderWrapper = document.createElement("div");
        loaderWrapper.id = BetterLyrics.Constants.LYRICS_LOADER_ID;
      } else if (loaderWrapper.hasAttribute("active")) {
        return;
      }

      tabRenderer.prepend(loaderWrapper);
      loaderWrapper.style.display = "inline-block !important";
      loaderWrapper.setAttribute("active", "");
      loaderWrapper.hidden = false;
      loaderWrapper.scrollIntoView({
        behavior: "instant",
        block: "start",
        inline: "start",
      });
    } catch (err) {
      BetterLyrics.Utils.log(err);
    }
  },

  /**
   * Removes the loading spinner with animation and cleanup.
   */
  flushLoader: () => {
    try {
      const loaderWrapper = document.getElementById(BetterLyrics.Constants.LYRICS_LOADER_ID);
      if (loaderWrapper?.hasAttribute("active")) {
        clearTimeout(BetterLyrics.App.loaderAnimationEndTimeout);
        loaderWrapper.dataset.animatingOut = true;
        loaderWrapper.removeAttribute("active");

        loaderWrapper.addEventListener("transitionend", function handleTransitionEnd(_event) {
          clearTimeout(BetterLyrics.App.loaderAnimationEndTimeout);
          loaderWrapper.dataset.animatingOut = false;
          BetterLyrics.DOM.loaderMayBeActive = false;
          loaderWrapper.removeEventListener("transitionend", handleTransitionEnd);
          BetterLyrics.Utils.log(BetterLyrics.Constants.LOADER_TRANSITION_ENDED);
        });

        BetterLyrics.App.loaderAnimationEndTimeout = setTimeout(() => {
          loaderWrapper.dataset.animatingOut = false;
          BetterLyrics.DOM.loaderMayBeActive = false;
          BetterLyrics.Utils.log(BetterLyrics.Constants.LOADER_ANIMATION_END_FAILED);
        }, 1000);
      }
    } catch (err) {
      BetterLyrics.Utils.log(err);
    }
  },

  /**
   * Checks if the loader is currently active or animating.
   *
   * @returns {boolean} True if loader is active
   */
  isLoaderActive: () => {
    try {
      if (!BetterLyrics.DOM.loaderMayBeActive) {
        return false;
      }
      const loaderWrapper = document.getElementById(BetterLyrics.Constants.LYRICS_LOADER_ID);
      if (loaderWrapper) {
        return loaderWrapper.hasAttribute("active") || loaderWrapper.dataset.animatingOut === "true";
      }
    } catch (err) {
      BetterLyrics.Utils.log(err);
    }
    return false;
  },

  /**
   * Clears all lyrics content from the wrapper element.
   */
  clearLyrics: () => {
    try {
      const lyricsWrapper = document.getElementById(BetterLyrics.Constants.LYRICS_WRAPPER_ID);
      if (lyricsWrapper) {
        lyricsWrapper.innerHTML = "";
      }
    } catch (err) {
      BetterLyrics.Utils.log(err);
    }
  },
  /** @type {MutationObserver | null} */
  backgroundChangeObserver: null,
  /**
   * Adds album art as a background image to the layout.
   * Sets up mutation observer to watch for art changes.
   *
   * @param {string} videoId - YouTube video ID for fallback image
   */
  addAlbumArtToLayout: videoId => {
    if (!videoId) return;

    if (BetterLyrics.DOM.backgroundChangeObserver) {
      BetterLyrics.DOM.backgroundChangeObserver.disconnect();
    }

    const injectAlbumArt = () => {
      if (albumArt.src.startsWith("data:image")) {
        BetterLyrics.DOM.injectAlbumArt("https://img.youtube.com/vi/" + videoId + "/0.jpg");
      } else {
        BetterLyrics.DOM.injectAlbumArt(albumArt.src);
      }
    };

    const albumArt = document.querySelector(BetterLyrics.Constants.SONG_IMAGE_SELECTOR);
    const observer = new MutationObserver(() => {
      injectAlbumArt();
      BetterLyrics.Utils.log(BetterLyrics.Constants.ALBUM_ART_ADDED_FROM_MUTATION_LOG);
    });

    observer.observe(albumArt, { attributes: true });
    BetterLyrics.DOM.backgroundChangeObserver = observer;

    injectAlbumArt();
    BetterLyrics.Utils.log(BetterLyrics.Constants.ALBUM_ART_ADDED_LOG);
  },

  /**
   * Injects album art URL as a CSS custom property.
   *
   * @param {string} src - Image source URL
   */
  injectAlbumArt: src => {
    const img = new Image();
    img.src = src;

    img.onload = () => {
      document.getElementById("layout").style = `--blyrics-background-img: url('${src}')`;
    };
  },

  /**
   * Removes album art from layout and disconnects observers.
   */
  removeAlbumArtFromLayout: () => {
    if (BetterLyrics.DOM.backgroundChangeObserver) {
      BetterLyrics.DOM.backgroundChangeObserver.disconnect();
      BetterLyrics.DOM.backgroundChangeObserver = null;
    }
    const layout = document.getElementById("layout");
    if (layout) {
      layout.style.removeProperty("--blyrics-background-img");
      BetterLyrics.Utils.log(BetterLyrics.Constants.ALBUM_ART_REMOVED_LOG);
    }
  },

  /**
   * Adds a button for users to contribute lyrics.
   *
   * @param {string} song - Song title
   * @param {string} artist - Artist name
   * @param {string} album - Album name
   * @param {number} duration - Song duration in seconds
   */
  addNoLyricsButton: (song, artist, album, duration) => {
    const lyricsWrapper = document.getElementById(BetterLyrics.Constants.LYRICS_WRAPPER_ID);
    if (!lyricsWrapper) return;

    const buttonContainer = document.createElement("div");
    buttonContainer.className = "blyrics-no-lyrics-button-container";

    const addLyricsButton = document.createElement("button");
    addLyricsButton.className = "blyrics-add-lyrics-button";
    addLyricsButton.textContent = "Add Lyrics to LRCLib";

    const url = new URL(BetterLyrics.Constants.LRCLIB_UPLOAD_URL);
    if (song) url.searchParams.append("title", song);
    if (artist) url.searchParams.append("artist", artist);
    if (album) url.searchParams.append("album", album);
    if (duration) url.searchParams.append("duration", duration);

    addLyricsButton.addEventListener("click", () => {
      window.open(url.toString(), "_blank");
    });

    buttonContainer.appendChild(addLyricsButton);
    lyricsWrapper.appendChild(buttonContainer);
  },

  /**
   * Injects required head tags including font links and image preloads.
   */
  injectHeadTags: () => {
    const imgURL = "https://better-lyrics.boidu.dev/icon-512.png";

    const imagePreload = document.createElement("link");
    imagePreload.rel = "preload";
    imagePreload.as = "image";
    imagePreload.href = imgURL;

    document.head.appendChild(imagePreload);

    const fontLink = document.createElement("link");
    fontLink.href = BetterLyrics.Constants.FONT_LINK;
    fontLink.rel = "stylesheet";
    document.head.appendChild(fontLink);
  },

  /**
   * Cleans up DOM elements and resets state when switching songs.
   */
  cleanup: () => {
    BetterLyrics.DOM.scrollPos = -1;

    if (BetterLyrics.App.lyricsObserver) {
      BetterLyrics.App.lyricsObserver.disconnect();
      BetterLyrics.App.lyricsObserver = null;
    }

    const ytMusicLyrics = document.querySelector(BetterLyrics.Constants.NO_LYRICS_TEXT_SELECTOR)?.parentElement;
    if (ytMusicLyrics) {
      ytMusicLyrics.style.display = "";
    }

    const blyricsFooter = document.getElementsByClassName(BetterLyrics.Constants.FOOTER_CLASS)[0];

    if (blyricsFooter) {
      blyricsFooter.remove();
    }

    BetterLyrics.DOM.getResumeScrollElement().setAttribute("autoscroll-hidden", "true");

    const buttonContainer = document.querySelector(".blyrics-no-lyrics-button-container");
    if (buttonContainer) {
      buttonContainer.remove();
    }

    // 重置悬浮歌词内容（但不清理画中画资源，保持用户选择）
    BetterLyrics.DOM.updateFloatingLyrics(BetterLyrics.DOM.currentSongTitle || "等待歌词...");

    BetterLyrics.DOM.clearLyrics();
  },
  /**
   * Injects the player information script into the page.
   */
  injectGetSongInfo: () => {
    const s = document.createElement("script");
    s.src = chrome.runtime.getURL("src/script.js");
    s.id = "blyrics-script";
    s.onload = function () {
      this.remove();
    };
    (document.head || document.documentElement).appendChild(s);
  },
  skipScrolls: 0,
  skipScrollsDecayTimes: [],
  scrollResumeTime: 0,
  scrollPos: 0,
  selectedElementIndex: 0,
  nextScrollAllowedTime: 0,
  /**
   * Time in seconds to offset lyric highlighting by
   */
  lyricTimeOffset: 0.015,
  /**
   * Time in seconds before lyric highlight to begin scroll to the next lyric
   */
  lyricScrollTimeOffset: 0.5,
  wasUserScrolling: false,
  lastTime: 0,
  lastPlayState: false,
  lastEventCreationTime: 0,
  cachedTransitionDuration: -1,
  getTransitionDurationInMs(lyricsElement) {
    if (BetterLyrics.DOM.cachedTransitionDuration === -1) {
      BetterLyrics.DOM.cachedTransitionDuration = toMs(
        window.getComputedStyle(lyricsElement).getPropertyValue("transition-duration")
      );
    }

    return BetterLyrics.DOM.cachedTransitionDuration;
  },
  /**
   * Main lyrics synchronization function that handles timing, highlighting, and scrolling.
   *
   * @param {number} currentTime - Current playback time in seconds
   * @param {number} eventCreationTime - Timestamp when the event was created
   * @param {boolean} [isPlaying=true] - Whether audio is currently playing
   * @param {boolean} [smoothScroll=true] - Whether to use smooth scrolling
   */
  tickLyrics: function (currentTime, eventCreationTime, isPlaying = true, smoothScroll = true) {
    const now = Date.now();
    if (BetterLyrics.DOM.isLoaderActive() || !BetterLyrics.App.areLyricsTicking || (currentTime === 0 && !isPlaying)) {
      return;
    }
    BetterLyrics.DOM.lastTime = currentTime;
    BetterLyrics.DOM.lastPlayState = isPlaying;
    BetterLyrics.DOM.lastEventCreationTime = eventCreationTime;

    let timeOffset = now - eventCreationTime;
    if (!isPlaying) {
      timeOffset = 0;
    }

    currentTime += timeOffset / 1000;

    const tabSelector = document.getElementsByClassName(BetterLyrics.Constants.TAB_HEADER_CLASS)[1];
    console.assert(tabSelector != null);

    const playerState = document.getElementById("player-page").getAttribute("player-ui-state");
    const isPlayerOpen =
      playerState === "PLAYER_PAGE_OPEN" || playerState === "FULLSCREEN" || playerState === "MINIPLAYER_IN_PLAYER_PAGE";
    // Don't tick lyrics if they're not visible
    if (tabSelector.getAttribute("aria-selected") !== "true" || !isPlayerOpen) {
      return;
    }

    currentTime += BetterLyrics.DOM.lyricTimeOffset;
    const lyricScrollTime = currentTime + BetterLyrics.DOM.lyricScrollTimeOffset;
    try {
      const lyricsElement = document.getElementsByClassName(BetterLyrics.Constants.LYRICS_CLASS)[0];
      // If lyrics element doesn't exist, clear the interval and return silently
      if (!lyricsElement) {
        BetterLyrics.App.areLyricsTicking = false;
        BetterLyrics.Utils.log(BetterLyrics.Constants.NO_LYRICS_ELEMENT_LOG);
        return;
      }

      /**
       * @type {LineData[]}
       */
      const lyricsData = BetterLyrics.App.lyricData;

      if (!lyricsData) {
        BetterLyrics.App.areLyricsTicking = false;
        BetterLyrics.Utils.log("Lyrics are ticking, but lyricsData is null!");
        return;
      }

      let selectedLyricHeight = 0;
      let targetScrollPos = 0;
      let availableScrollTime = 999;
      lyricsData.every((lineData, index) => {
        const time = lineData.time;
        let nextTime = Infinity;
        if (index + 1 < lyricsData.length) {
          const nextLyric = lyricsData[index + 1];
          nextTime = nextLyric.time;
        }

        if (lyricScrollTime >= time && lyricScrollTime < nextTime) {
          const elemBounds = getRelativeBounds(lyricsElement, lineData.lyricElement);
          targetScrollPos = elemBounds.y;
          selectedLyricHeight = elemBounds.height;
          availableScrollTime = nextTime - lyricScrollTime;
          const timeDelta = lyricScrollTime - time;
          if (BetterLyrics.DOM.selectedElementIndex !== index && timeDelta > 0.05 && index > 0) {
            BetterLyrics.Utils.log(`[BetterLyrics] Scrolling to new lyric was late, dt: ${timeDelta.toFixed(5)}s`);
          }
          BetterLyrics.DOM.selectedElementIndex = index;
          if (!lineData.isScrolled) {
            lineData.lyricElement.classList.add(BetterLyrics.Constants.CURRENT_LYRICS_CLASS);
            lineData.isScrolled = true;
            
            // 更新悬浮歌词窗口
            const currentLyricText = lineData.lyricElement.textContent || lineData.lyricElement.innerText;
            BetterLyrics.DOM.updateFloatingLyrics(currentLyricText);
          }
        } else {
          if (lineData.isScrolled) {
            lineData.lyricElement.classList.remove(BetterLyrics.Constants.CURRENT_LYRICS_CLASS);
            lineData.isScrolled = false;
          }
        }

        /**
         * Time in seconds to set up animations. This shouldn't affect any visible effects, just help when the browser stutters
         * @type {number}
         */
        let setUpAnimationEarlyTime = 2;

        if (!isPlaying) {
          setUpAnimationEarlyTime = 0;
        }
        if (currentTime + setUpAnimationEarlyTime >= time && currentTime < nextTime) {
          lineData.selected = true;

          const timeDelta = currentTime - time;
          const animationTimingOffset = (now - lineData.animationStartTimeMs) / 1000 - timeDelta;
          lineData.accumulatedOffsetMs = lineData.accumulatedOffsetMs / 1.08;
          lineData.accumulatedOffsetMs += animationTimingOffset * 1000 * 0.4;
          if (lineData.isAnimating && Math.abs(lineData.accumulatedOffsetMs) > 100 && isPlaying) {
            // Our sync is off for some reason
            lineData.isAnimating = false;
            // BetterLyrics.Utils.log("[BetterLyrics] Animation time sync is off, resetting");
          }

          if (!lineData.isAnimating) {
            const children = [lineData, ...lineData.parts];
            children.forEach(part => {
              const elDuration = part.duration;
              const elTime = part.time;
              const timeDelta = currentTime - elTime;

              part.lyricElement.classList.remove(BetterLyrics.Constants.ANIMATING_CLASS);

              //correct for the animation not starting at 0% and instead at -10%
              const swipeAnimationDelay = -timeDelta - elDuration * 0.1 + "s";
              const everythingElseDelay = -timeDelta + "s";
              part.lyricElement.style.setProperty("--blyrics-swipe-delay", swipeAnimationDelay);
              part.lyricElement.style.setProperty("--blyrics-anim-delay", everythingElseDelay);

              part.lyricElement.classList.add(BetterLyrics.Constants.PRE_ANIMATING_CLASS);
              reflow(part.lyricElement);
              part.lyricElement.classList.add(BetterLyrics.Constants.ANIMATING_CLASS);
              part.animationStartTimeMs = now - timeDelta * 1000;
            });

            lineData.isAnimating = true;
            lineData.accumulatedOffsetMs = 0;
          }

          if (isPlaying !== lineData.isAnimationPlayStatePlaying) {
            lineData.isAnimationPlayStatePlaying = isPlaying;
            if (!isPlaying) {
              lineData.selected = false;
              const children = [lineData, ...lineData.parts];
              children.forEach(part => {
                if (part.animationStartTimeMs > now) {
                  part.lyricElement.classList.remove(BetterLyrics.Constants.ANIMATING_CLASS);
                  part.lyricElement.classList.remove(BetterLyrics.Constants.PRE_ANIMATING_CLASS);
                }
              });
            }
          }
        } else {
          if (lineData.selected) {
            const children = [lineData, ...lineData.parts];
            children.forEach(part => {
              part.lyricElement.style.setProperty("--blyrics-swipe-delay", "");
              part.lyricElement.style.setProperty("--blyrics-anim-delay", "");
              part.lyricElement.classList.remove(BetterLyrics.Constants.ANIMATING_CLASS);
              part.lyricElement.classList.remove(BetterLyrics.Constants.PRE_ANIMATING_CLASS);
              part.isAnimating = false;
              part.animationStartTimeMs = Infinity;
            });
            lineData.selected = false;
          }
        }
        return true;
      });

      // lyricsHeight can change slightly due to animations
      const lyricsHeight = lyricsElement.getBoundingClientRect().height;
      const tabRenderer = document.querySelector(BetterLyrics.Constants.TAB_RENDERER_SELECTOR);
      const tabRendererHeight = tabRenderer.getBoundingClientRect().height;
      let scrollTop = tabRenderer.scrollTop;

      const topOffsetMultiplier = 0.37; // 0.5 means the selected lyric will be in the middle of the screen, 0 means top, 1 means bottom

      if (BetterLyrics.DOM.scrollResumeTime < Date.now() || BetterLyrics.DOM.scrollPos === -1) {
        if (BetterLyrics.DOM.wasUserScrolling) {
          BetterLyrics.DOM.getResumeScrollElement().setAttribute("autoscroll-hidden", "true");
          lyricsElement.classList.remove(BetterLyrics.Constants.USER_SCROLLING_CLASS);
          BetterLyrics.DOM.wasUserScrolling = false;
        }

        const scrollPosOffset = Math.max(0, tabRendererHeight * topOffsetMultiplier - selectedLyricHeight / 2);
        let scrollPos = Math.max(0, targetScrollPos - scrollPosOffset);
        scrollPos = Math.max(Math.min(lyricsHeight - tabRendererHeight, scrollPos), 0);

        if (Math.abs(scrollTop - scrollPos) > 2 && Date.now() > BetterLyrics.DOM.nextScrollAllowedTime) {
          if (smoothScroll) {
            lyricsElement.style.transitionTimingFunction = "";
            lyricsElement.style.transitionProperty = "";
            lyricsElement.style.transitionDuration = "";

            let scrollTime = BetterLyrics.DOM.getTransitionDurationInMs(lyricsElement);
            if (scrollTime > availableScrollTime * 1000 - 50) {
              scrollTime = availableScrollTime * 1000 - 50;
            }
            if (scrollTime < 200) {
              scrollTime = 200;
            }

            lyricsElement.style.transition = "top 0s ease-in-out 0s";
            lyricsElement.style.top = `${-(scrollTop - scrollPos)}px`;
            reflow(lyricsElement);
            if (scrollTime < 700) {
              lyricsElement.style.transitionProperty = "top";
              lyricsElement.style.transitionTimingFunction = "ease";
            } else {
              lyricsElement.style.transition = "";
            }
            lyricsElement.style.transitionDuration = `${scrollTime}ms`;
            lyricsElement.style.top = "0px";

            BetterLyrics.DOM.nextScrollAllowedTime = scrollTime + Date.now() + 20;
          }
          let extraHeight = Math.max(tabRendererHeight * (1 - topOffsetMultiplier), tabRendererHeight - lyricsHeight);

          document.getElementById(BetterLyrics.Constants.LYRICS_SPACING_ELEMENT_ID).style.height =
            `${extraHeight.toFixed(0)}px`;
          scrollTop = scrollPos;
          BetterLyrics.DOM.scrollPos = scrollPos;
        }
      } else {
        if (!BetterLyrics.DOM.wasUserScrolling) {
          BetterLyrics.DOM.getResumeScrollElement().removeAttribute("autoscroll-hidden");
          lyricsElement.classList.add(BetterLyrics.Constants.USER_SCROLLING_CLASS);
          BetterLyrics.DOM.wasUserScrolling = true;
        }
      }

      if (Math.abs(scrollTop - tabRenderer.scrollTop) > 1) {
        tabRenderer.scrollTop = scrollTop;
        BetterLyrics.DOM.skipScrolls += 1;
        BetterLyrics.DOM.skipScrollsDecayTimes.push(Date.now() + 2000);
      }

      let j = 0;
      for (; j < BetterLyrics.DOM.skipScrollsDecayTimes.length; j++) {
        if (BetterLyrics.DOM.skipScrollsDecayTimes[j] > now) {
          break;
        }
      }
      BetterLyrics.DOM.skipScrollsDecayTimes = BetterLyrics.DOM.skipScrollsDecayTimes.slice(j);
      BetterLyrics.DOM.skipScrolls -= j;
      if (BetterLyrics.DOM.skipScrolls < 1) {
        BetterLyrics.DOM.skipScrolls = 1; // Always leave at least one for when the window is refocused.
      }
    } catch (err) {
      if (!err.message?.includes("undefined")) {
        BetterLyrics.Utils.log(BetterLyrics.Constants.LYRICS_CHECK_INTERVAL_ERROR, err);
      }
      return true;
    }
  },

  /**
   * Called when a new lyrics element is added to trigger re-sync.
   */
  lyricsElementAdded: () => {
    if (!BetterLyrics.App.areLyricsTicking) {
      return;
    }
    BetterLyrics.DOM.tickLyrics(
      BetterLyrics.DOM.lastTime,
      BetterLyrics.DOM.lastEventCreationTime,
      BetterLyrics.DOM.lastPlayState,
      false
    );
  },
  /**
   * Injects song title and artist information used in fullscreen mode.
   *
   * @param {string} title - Song title
   * @param {string} artist - Artist name
   */
  injectSongAttributes: (title, artist) => {
    const mainPanel = document.getElementById("main-panel");
    console.assert(mainPanel != null);
    const existingSongInfo = document.getElementById("blyrics-song-info");
    const existingWatermark = document.getElementById("blyrics-watermark");

    existingSongInfo?.remove();
    existingWatermark?.remove();

    const titleElm = document.createElement("p");
    titleElm.id = "blyrics-title";
    titleElm.textContent = title;

    const artistElm = document.createElement("p");
    artistElm.id = "blyrics-artist";
    artistElm.textContent = artist;

    const songInfoWrapper = document.createElement("div");
    songInfoWrapper.id = "blyrics-song-info";
    songInfoWrapper.appendChild(titleElm);
    songInfoWrapper.appendChild(artistElm);
    mainPanel.appendChild(songInfoWrapper);
  },

  /**
   * Gets or creates the resume autoscroll button element.
   *
   * @returns {HTMLElement} The resume scroll button element
   */
  getResumeScrollElement() {
    let elem = document.getElementById("autoscroll-resume-button");
    if (!elem) {
      const wrapper = document.createElement("div");
      wrapper.id = "autoscroll-resume-wrapper";
      wrapper.className = "autoscroll-resume-wrapper";
      elem = document.createElement("button");
      elem.id = "autoscroll-resume-button";
      elem.innerText = "Resume Autoscroll";
      elem.classList.add("autoscroll-resume-button");
      elem.setAttribute("autoscroll-hidden", "true");
      elem.addEventListener("click", () => {
        BetterLyrics.DOM.scrollResumeTime = 0;
        elem.setAttribute("autoscroll-hidden", "true");
      });

      document.querySelector("#side-panel > tp-yt-paper-tabs").after(wrapper);
      wrapper.appendChild(elem);
    }
    return elem;
  },

  /**
   * 悬浮歌词画中画状态管理
   */
  floatingLyricsVisible: false,
  pipVideoElement: null,
  pipCanvas: null,
  pipContext: null,
  pipAnimationFrame: null,
  pipLyricsText: "",
  pipIsAnimating: false,
  currentSongTitle: "",
  // PiP configurable settings (can be overridden from storage)
  pipSettings: {
    coverRatio: BetterLyrics.Constants.PIP_COVER_WIDTH_RATIO,
    baseFontSize: BetterLyrics.Constants.PIP_TEXT_BASE_FONT_SIZE,
    minFontSize: BetterLyrics.Constants.PIP_TEXT_MIN_FONT_SIZE,
    lineHeight: BetterLyrics.Constants.PIP_TEXT_LINE_HEIGHT,
    maxLines: BetterLyrics.Constants.PIP_TEXT_MAX_LINES,
    width: BetterLyrics.Constants.PIP_CANVAS_WIDTH,
    height: BetterLyrics.Constants.PIP_CANVAS_HEIGHT,
  },
  // PiP album cover state
  pipCoverImage: null,
  pipCoverLoaded: false,
  pipCoverObserver: null,

  /**
   * 切换悬浮歌词画中画的显示/隐藏状态
   */
  toggleFloatingLyrics: function() {
    BetterLyrics.Utils.log("[BetterLyrics] 切换悬浮歌词画中画模式");
    if (BetterLyrics.DOM.floatingLyricsVisible) {
      BetterLyrics.DOM.hideFloatingLyrics();
    } else {
      BetterLyrics.DOM.showFloatingLyrics();
    }
  },

  /**
   * 显示悬浮歌词画中画
   */
  showFloatingLyrics: function() {
    BetterLyrics.Utils.log("[BetterLyrics] 开始创建悬浮歌词画中画");
    
    if (BetterLyrics.DOM.floatingLyricsVisible) {
      BetterLyrics.Utils.log("[BetterLyrics] 悬浮歌词画中画已存在，直接进入画中画模式");
      BetterLyrics.DOM.enterPictureInPicture();
      return;
    }

    try {
      // 检查浏览器是否支持 Picture-in-Picture API
      if (!document.pictureInPictureEnabled) {
        BetterLyrics.Utils.log("[BetterLyrics] 浏览器不支持 Picture-in-Picture API");
        alert("您的浏览器不支持画中画功能，请使用 Chrome 70+ 或 Firefox 71+ 版本");
        return;
      }

      // 读取可配置的 PiP 设置（若存在）
      try {
        BetterLyrics.Storage.getStorage({
          pipCoverRatio: BetterLyrics.Constants.PIP_COVER_WIDTH_RATIO,
          pipMaxLines: BetterLyrics.Constants.PIP_TEXT_MAX_LINES,
          pipBaseFontSize: BetterLyrics.Constants.PIP_TEXT_BASE_FONT_SIZE,
          pipMinFontSize: BetterLyrics.Constants.PIP_TEXT_MIN_FONT_SIZE,
        }, result => {
          BetterLyrics.DOM.pipSettings.coverRatio = Math.max(0, Math.min(0.7, Number(result.pipCoverRatio) || BetterLyrics.Constants.PIP_COVER_WIDTH_RATIO));
          BetterLyrics.DOM.pipSettings.maxLines = Math.max(1, Number(result.pipMaxLines) || BetterLyrics.Constants.PIP_TEXT_MAX_LINES);
          BetterLyrics.DOM.pipSettings.baseFontSize = Math.max(10, Number(result.pipBaseFontSize) || BetterLyrics.Constants.PIP_TEXT_BASE_FONT_SIZE);
          BetterLyrics.DOM.pipSettings.minFontSize = Math.max(8, Number(result.pipMinFontSize) || BetterLyrics.Constants.PIP_TEXT_MIN_FONT_SIZE);
        });
      } catch (_e) {}

      // 创建画布用于渲染歌词
      BetterLyrics.DOM.createPipCanvas();
      
      // 创建视频元素
      BetterLyrics.DOM.createPipVideoElement();
      
      // 开始渲染循环
      BetterLyrics.DOM.startPipRendering();
      
      // 尝试更新封面
      try {
        const vid = BetterLyrics.App?.lastVideoId;
        BetterLyrics.DOM.updatePipCover(vid);
      } catch (_e) {}
      
      // 进入画中画模式
      BetterLyrics.DOM.enterPictureInPicture();
      
      // 初始显示当前歌曲名
      if (BetterLyrics.DOM.currentSongTitle) {
        BetterLyrics.DOM.pipLyricsText = BetterLyrics.DOM.currentSongTitle;
      }
      
      BetterLyrics.DOM.floatingLyricsVisible = true;
      BetterLyrics.DOM.updateFloatingLyricsButton(true);
      
      BetterLyrics.Utils.log("[BetterLyrics] 悬浮歌词画中画创建成功");
      
    } catch (error) {
      BetterLyrics.Utils.log("[BetterLyrics] 创建悬浮歌词画中画失败:", error);
      BetterLyrics.DOM.cleanupPipResources();
    }
  },

  /**
   * 隐藏悬浮歌词画中画
   */
  hideFloatingLyrics: function() {
    BetterLyrics.Utils.log("[BetterLyrics] 隐藏悬浮歌词画中画");
    
    try {
      // 退出画中画模式
      if (document.pictureInPictureElement) {
        document.exitPictureInPicture().catch(err => {
          BetterLyrics.Utils.log("[BetterLyrics] 退出画中画模式失败:", err);
        });
      }
      
      // 清理资源
      BetterLyrics.DOM.cleanupPipResources();
      
      BetterLyrics.DOM.floatingLyricsVisible = false;
      BetterLyrics.DOM.updateFloatingLyricsButton(false);
      
      BetterLyrics.Utils.log("[BetterLyrics] 悬浮歌词画中画已隐藏");
      
    } catch (error) {
      BetterLyrics.Utils.log("[BetterLyrics] 隐藏悬浮歌词画中画失败:", error);
    }
  },

  /**
   * 更新悬浮歌词内容
   * @param {string} text - 当前歌词文本
   */
  updateFloatingLyrics: function(text) {
    if (!BetterLyrics.DOM.floatingLyricsVisible) {
      return;
    }

    try {
      // 更新歌词文本
      if (text && text.trim() !== "") {
        BetterLyrics.DOM.pipLyricsText = text;
        BetterLyrics.Utils.log("[BetterLyrics] 更新画中画歌词:", text);
      } else {
        // 如果没有当前歌词，尝试显示下一句，否则显示歌曲名
        const nextLyric = BetterLyrics.DOM.getNextLyric();
        if (nextLyric) {
          BetterLyrics.DOM.pipLyricsText = nextLyric;
        } else {
          // BetterLyrics.DOM.pipLyricsText = BetterLyrics.DOM.currentSongTitle || "等待歌词...";
          BetterLyrics.DOM.pipLyricsText = "~";
        }
      }
    } catch (error) {
      BetterLyrics.Utils.log("[BetterLyrics] 更新悬浮歌词内容失败:", error);
    }
  },
  
  /**
   * 获取下一句歌词
   * @returns {string} 下一句歌词文本
   */
  getNextLyric: function() {
    const lyricsData = BetterLyrics.App.lyricData;
    if (!lyricsData || lyricsData.length === 0) return "";
    
    const currentTime = BetterLyrics.DOM.lastTime;
    
    // 查找下一句歌词
    for (let i = 0; i < lyricsData.length; i++) {
      if (lyricsData[i].time > currentTime) {
        return lyricsData[i].lyricElement.textContent || "";
      }
    }
    
    return "";
  },
  
  

  /**
   * 创建画中画画布
   */
  createPipCanvas: function() {
    BetterLyrics.Utils.log("[BetterLyrics] 创建画中画画布");
    
    // 创建隐藏的画布元素
    BetterLyrics.DOM.pipCanvas = document.createElement("canvas");
    BetterLyrics.DOM.pipCanvas.width = BetterLyrics.DOM.pipSettings.width;
    BetterLyrics.DOM.pipCanvas.height = BetterLyrics.DOM.pipSettings.height;
    BetterLyrics.DOM.pipCanvas.style.position = "fixed";
    BetterLyrics.DOM.pipCanvas.style.top = "-9999px";
    BetterLyrics.DOM.pipCanvas.style.left = "-9999px";
    BetterLyrics.DOM.pipCanvas.style.pointerEvents = "none";
    
    // 获取画布上下文
    BetterLyrics.DOM.pipContext = BetterLyrics.DOM.pipCanvas.getContext("2d");
    
    // 添加到页面
    document.body.appendChild(BetterLyrics.DOM.pipCanvas);
    
    BetterLyrics.Utils.log("[BetterLyrics] 画中画画布创建完成");
  },

  /**
   * 创建画中画视频元素
   */
  createPipVideoElement: function() {
    BetterLyrics.Utils.log("[BetterLyrics] 创建画中画视频元素");
    
    // 创建视频元素
    BetterLyrics.DOM.pipVideoElement = document.createElement("video");
    BetterLyrics.DOM.pipVideoElement.width = BetterLyrics.DOM.pipSettings.width;
    BetterLyrics.DOM.pipVideoElement.height = BetterLyrics.DOM.pipSettings.height;
    BetterLyrics.DOM.pipVideoElement.muted = true;
    BetterLyrics.DOM.pipVideoElement.autoplay = true;
    BetterLyrics.DOM.pipVideoElement.loop = true;
    BetterLyrics.DOM.pipVideoElement.style.position = "fixed";
    BetterLyrics.DOM.pipVideoElement.style.top = "-9999px";
    BetterLyrics.DOM.pipVideoElement.style.left = "-9999px";
    BetterLyrics.DOM.pipVideoElement.style.pointerEvents = "none";
    
    // 设置视频源为画布流
    const stream = BetterLyrics.DOM.pipCanvas.captureStream(30); // 30 FPS
    BetterLyrics.DOM.pipVideoElement.srcObject = stream;
    
    // 添加到页面
    document.body.appendChild(BetterLyrics.DOM.pipVideoElement);
    
    // 监听视频加载事件
    BetterLyrics.DOM.pipVideoElement.addEventListener("loadedmetadata", () => {
      BetterLyrics.Utils.log("[BetterLyrics] 画中画视频元数据加载完成");
    });
    
    BetterLyrics.Utils.log("[BetterLyrics] 画中画视频元素创建完成");
  },

  /**
   * 更新 PiP 封面图像
   * @param {string} videoId
   */
  updatePipCover: function(videoId) {
    try {
      // 观察歌曲封面变化
      const albumArt = document.querySelector(BetterLyrics.Constants.SONG_IMAGE_SELECTOR);
      if (!albumArt) {
        // 使用缩略图兜底
        if (videoId) {
          BetterLyrics.DOM.loadPipCoverSrc("https://img.youtube.com/vi/" + videoId + "/0.jpg");
        }
        return;
      }

      const computeSrc = () => {
        const src = albumArt.getAttribute("src") || "";
        if (!src || src.startsWith("data:image")) {
          return videoId ? ("https://img.youtube.com/vi/" + videoId + "/0.jpg") : "";
        }
        return src;
      };

      const src = computeSrc();
      if (src) {
        BetterLyrics.DOM.loadPipCoverSrc(src);
      }

      // 绑定 observer 监听封面变化
      if (BetterLyrics.DOM.pipCoverObserver) {
        BetterLyrics.DOM.pipCoverObserver.disconnect();
        BetterLyrics.DOM.pipCoverObserver = null;
      }
      const observer = new MutationObserver(() => {
        const next = computeSrc();
        if (next) {
          BetterLyrics.DOM.loadPipCoverSrc(next);
        }
      });
      observer.observe(albumArt, { attributes: true, attributeFilter: ["src"] });
      BetterLyrics.DOM.pipCoverObserver = observer;
    } catch (err) {
      BetterLyrics.Utils.log("[BetterLyrics] 更新 PiP 封面失败:", err);
    }
  },

  /**
   * 异步加载封面
   * @param {string} src
   */
  loadPipCoverSrc: function(src) {
    try {
      const img = new Image();
      img.crossOrigin = "anonymous";
      BetterLyrics.DOM.pipCoverLoaded = false;
      img.onload = () => {
        BetterLyrics.DOM.pipCoverImage = img;
        BetterLyrics.DOM.pipCoverLoaded = true;
      };
      img.onerror = () => {
        BetterLyrics.DOM.pipCoverLoaded = false;
      };
      img.src = src;
    } catch (err) {
      BetterLyrics.Utils.log("[BetterLyrics] 加载 PiP 封面失败:", err);
    }
  },

  /**
   * 开始画中画渲染循环
   */
  startPipRendering: function() {
    BetterLyrics.Utils.log("[BetterLyrics] 开始画中画渲染循环");
    
    if (BetterLyrics.DOM.pipIsAnimating) {
      return;
    }
    
    BetterLyrics.DOM.pipIsAnimating = true;
    BetterLyrics.DOM.renderPipFrame();
  },

  /**
   * 渲染画中画帧
   */
  renderPipFrame: function() {
    if (!BetterLyrics.DOM.pipIsAnimating || !BetterLyrics.DOM.pipContext) {
      return;
    }
    
    try {
      const canvas = BetterLyrics.DOM.pipCanvas;
      const ctx = BetterLyrics.DOM.pipContext;
      
      // 清空画布
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // 背景
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // 绘制封面（可调宽度比，保持不超过方形高度）
      const desiredCoverWidth = Math.round(canvas.width * BetterLyrics.DOM.pipSettings.coverRatio);
      const coverWidth = Math.min(desiredCoverWidth, canvas.height);
      const coverHeight = canvas.height;
      const coverX = 0;
      const coverY = 0;
      if (BetterLyrics.DOM.pipCoverLoaded && BetterLyrics.DOM.pipCoverImage) {
        // 背景模糊蒙层下的封面阴影底
        ctx.save();
        ctx.globalAlpha = 0.9;
        // 将封面等比裁剪为覆盖左侧区域（letterbox 填充）
        const img = BetterLyrics.DOM.pipCoverImage;
        const imgRatio = img.width / img.height;
        const targetRatio = coverWidth / coverHeight;
        let sx = 0, sy = 0, sw = img.width, sh = img.height;
        if (imgRatio > targetRatio) {
          // 图片更宽，裁左右
          const newWidth = sh * targetRatio;
          sx = (sw - newWidth) / 2;
          sw = newWidth;
        } else if (imgRatio < targetRatio) {
          // 图片更高，裁上下
          const newHeight = sw / targetRatio;
          sy = (sh - newHeight) / 2;
          sh = newHeight;
        }
        ctx.drawImage(img, sx, sy, sw, sh, coverX, coverY, coverWidth, coverHeight);
        ctx.restore();
      } else {
        // 占位渐变
        const gradient = ctx.createLinearGradient(0, 0, 0, coverHeight);
        gradient.addColorStop(0, "#222");
        gradient.addColorStop(1, "#111");
        ctx.fillStyle = gradient;
        ctx.fillRect(coverX, coverY, coverWidth, coverHeight);
      }

      // 右侧信息区域背景
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.fillRect(coverWidth, 0, canvas.width - coverWidth, canvas.height);
      
      // 设置文字样式
      ctx.fillStyle = "#ffffff";
      // 字体大小将在下方根据内容自适应
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      
      // 添加文字阴影
      ctx.shadowColor = "rgba(0, 0, 0, 0.8)";
      ctx.shadowBlur = 4;
      ctx.shadowOffsetX = 2;
      ctx.shadowOffsetY = 2;
      
      // 绘制歌词文本
      const text = BetterLyrics.DOM.pipLyricsText || BetterLyrics.DOM.currentSongTitle || "等待歌词...";
      const padding = 16;
      const textAreaX = coverWidth + padding;
      const textAreaWidth = canvas.width - coverWidth - padding * 2;

      // 根据内容自适应字体与行数，确保不裁切，不使用省略号
      const baseSize = BetterLyrics.DOM.pipSettings.baseFontSize;
      const minSize = BetterLyrics.DOM.pipSettings.minFontSize;
      let fontSize = baseSize;
      let lineHeight = BetterLyrics.DOM.pipSettings.lineHeight * (fontSize / baseSize);
      let lines = [];
      const maxLines = BetterLyrics.DOM.pipSettings.maxLines;

      const setFont = size => {
        ctx.font = `bold ${Math.round(size)}px system-ui, -apple-system, sans-serif`;
      };

      const fits = (size) => {
        setFont(size);
        const lh = BetterLyrics.DOM.pipSettings.lineHeight * (size / baseSize);
        lines = BetterLyrics.DOM.wrapTextSmart(ctx, text, textAreaWidth, maxLines);
        return lines.length <= maxLines && lines.length * lh <= (canvas.height - padding * 2);
      };

      // 尝试从基准向下收缩，直到适配
      fontSize = baseSize;
      while (!fits(fontSize) && fontSize > minSize) {
        fontSize -= 1;
      }
      setFont(fontSize);
      lineHeight = BetterLyrics.DOM.pipSettings.lineHeight * (fontSize / baseSize);
      // 再次保证行数在限制内
      lines = BetterLyrics.DOM.wrapTextSmart(ctx, text, textAreaWidth, maxLines);

      // 垂直居中绘制
      const textBlockHeight = (lines.length - 1) * lineHeight;
      const startY = (canvas.height - textBlockHeight) / 2;
      lines.forEach((line, index) => {
        const y = startY + index * lineHeight;
        ctx.fillText(line, textAreaX + textAreaWidth / 2, y);
      });
      
      // 重置阴影
      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;
      
    } catch (error) {
      BetterLyrics.Utils.log("[BetterLyrics] 渲染画中画帧失败:", error);
    }
    
    // 继续下一帧
    BetterLyrics.DOM.pipAnimationFrame = requestAnimationFrame(() => {
      BetterLyrics.DOM.renderPipFrame();
    });
  },

  /**
   * 文本换行处理
   * @param {CanvasRenderingContext2D} ctx - 画布上下文
   * @param {string} text - 要换行的文本
   * @param {number} maxWidth - 最大宽度
   * @returns {string[]} 换行后的文本数组
   */
  wrapText: function(ctx, text, maxWidth) {
    // 兼容旧方法，保留接口
    return BetterLyrics.DOM.wrapTextSmart(ctx, text, maxWidth, Infinity);
  },

  /**
   * 更智能的换行：
   * - 支持 CJK 文本按字符换行
   * - 对拉丁文按单词优先，必要时按字符拆分
   * - 不添加省略号，超出部分自动进入下一行
   * @param {CanvasRenderingContext2D} ctx
   * @param {string} text
   * @param {number} maxWidth
   * @param {number} maxLines
   * @returns {string[]}
   */
  wrapTextSmart: function(ctx, text, maxWidth, maxLines) {
    if (!text) return [""];
    const isCJK = ch => /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/.test(ch);
    const tokens = [];
    // 将文本拆成 token：连续的拉丁单词或单个 CJK 字符
    let buffer = "";
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (isCJK(ch) || ch === "\n") {
        if (buffer) {
          tokens.push(buffer);
          buffer = "";
        }
        if (ch === "\n") {
          tokens.push("\n");
        } else {
          tokens.push(ch);
        }
      } else if (ch === " ") {
        buffer += ch;
        tokens.push(buffer);
        buffer = "";
      } else {
        buffer += ch;
      }
    }
    if (buffer) tokens.push(buffer);

    const lines = [];
    let current = "";
    tokens.forEach(tok => {
      if (tok === "\n") {
        lines.push(current);
        current = "";
        return;
      }
      const test = current ? current + tok : tok;
      if (ctx.measureText(test).width <= maxWidth) {
        current = test;
      } else {
        if (current) lines.push(current);
        // 若 token 本身过宽，则按字符拆分
        if (ctx.measureText(tok).width > maxWidth) {
          let piece = "";
          for (let i = 0; i < tok.length; i++) {
            const next = piece + tok[i];
            if (ctx.measureText(next).width <= maxWidth) {
              piece = next;
            } else {
              if (piece) lines.push(piece);
              piece = tok[i];
            }
          }
          current = piece;
        } else {
          current = tok;
        }
      }
    });
    if (current) lines.push(current);
    // 限制最大行数（不加省略号，超出的行直接丢弃）
    return lines.slice(0, Math.max(1, maxLines));
  },

  /**
   * 等待视频元素元数据就绪
   * @param {HTMLVideoElement} video
   * @param {number} timeoutMs
   * @returns {Promise<void>}
   */
  waitForVideoMetadata: function(video, timeoutMs = 1500) {
    return new Promise((resolve, reject) => {
      if (!video) {
        reject(new Error("Video element is null"));
        return;
      }
      if (video.readyState >= 1) {
        resolve();
        return;
      }
      const onLoaded = () => {
        cleanup();
        resolve();
      };
      const onError = (e) => {
        cleanup();
        reject(e);
      };
      const cleanup = () => {
        clearTimeout(timer);
        video.removeEventListener("loadedmetadata", onLoaded);
        video.removeEventListener("error", onError);
      };
      video.addEventListener("loadedmetadata", onLoaded, { once: true });
      video.addEventListener("error", onError, { once: true });
      const timer = setTimeout(() => {
        cleanup();
        reject(new Error("Timeout waiting for video metadata"));
      }, timeoutMs);
    });
  },

  /**
   * 进入画中画模式
   */
  enterPictureInPicture: async function() {
    const video = BetterLyrics.DOM.pipVideoElement;
    if (!video) {
      BetterLyrics.Utils.log("[BetterLyrics] 视频元素不存在，无法进入画中画模式");
      return;
    }

    BetterLyrics.Utils.log("[BetterLyrics] 尝试进入画中画模式");

    try {
      // 等待元数据
      if (video.readyState < 1) {
        BetterLyrics.Utils.log("[BetterLyrics] 等待视频元数据加载...");
        await BetterLyrics.DOM.waitForVideoMetadata(video, 3000);
      }

      // 确保视频处于可播放状态（流媒体通常需要调用 play）
      if (video.paused) {
        try {
          await video.play();
        } catch (playErr) {
          BetterLyrics.Utils.log("[BetterLyrics] 尝试播放视频失败（可忽略）:", playErr);
        }
      }

      // 如果已有其他元素在 PiP 中，先退出
      if (document.pictureInPictureElement && document.pictureInPictureElement !== video) {
        try {
          await document.exitPictureInPicture();
        } catch (exitErr) {
          BetterLyrics.Utils.log("[BetterLyrics] 退出现有画中画失败（可忽略）:", exitErr);
        }
      }

      await video.requestPictureInPicture();

      BetterLyrics.Utils.log("[BetterLyrics] 成功进入画中画模式");

      // 监听画中画状态变化（只注册一次）
      if (!BetterLyrics.DOM._pipListenerBound) {
        document.addEventListener("leavepictureinpicture", () => {
          BetterLyrics.Utils.log("[BetterLyrics] 离开画中画模式");
          BetterLyrics.DOM.floatingLyricsVisible = false;
          BetterLyrics.DOM.updateFloatingLyricsButton(false);
        });
        BetterLyrics.DOM._pipListenerBound = true;
      }
    } catch (error) {
      BetterLyrics.Utils.log("[BetterLyrics] 进入画中画模式失败:", error);
      // 对 InvalidStateError 进行一次延迟重试
      if (error && (error.name === "InvalidStateError" || /metadata/i.test(error.message || ""))) {
        try {
          BetterLyrics.Utils.log("[BetterLyrics] 重试进入画中画...");
          await new Promise(r => setTimeout(r, 200));
          await video.requestPictureInPicture();
          BetterLyrics.Utils.log("[BetterLyrics] 重试成功，已进入画中画");
          return;
        } catch (e2) {
          BetterLyrics.Utils.log("[BetterLyrics] 重试进入画中画失败:", e2);
        }
      }
      alert("无法进入画中画模式，请确保浏览器支持此功能");
    }
  },

  /**
   * 清理画中画资源
   */
  cleanupPipResources: function() {
    BetterLyrics.Utils.log("[BetterLyrics] 清理画中画资源");
    
    // 停止渲染循环
    if (BetterLyrics.DOM.pipAnimationFrame) {
      cancelAnimationFrame(BetterLyrics.DOM.pipAnimationFrame);
      BetterLyrics.DOM.pipAnimationFrame = null;
    }
    
    BetterLyrics.DOM.pipIsAnimating = false;
    
    // 清理视频元素
    if (BetterLyrics.DOM.pipVideoElement) {
      BetterLyrics.DOM.pipVideoElement.srcObject = null;
      if (BetterLyrics.DOM.pipVideoElement.parentNode) {
        BetterLyrics.DOM.pipVideoElement.parentNode.removeChild(BetterLyrics.DOM.pipVideoElement);
      }
      BetterLyrics.DOM.pipVideoElement = null;
    }
    
    // 清理画布元素
    if (BetterLyrics.DOM.pipCanvas) {
      if (BetterLyrics.DOM.pipCanvas.parentNode) {
        BetterLyrics.DOM.pipCanvas.parentNode.removeChild(BetterLyrics.DOM.pipCanvas);
      }
      BetterLyrics.DOM.pipCanvas = null;
      BetterLyrics.DOM.pipContext = null;
    }
    
    BetterLyrics.Utils.log("[BetterLyrics] 画中画资源清理完成");
  },

  /**
   * 更新悬浮歌词按钮状态
   * @param {boolean} isVisible - 是否可见
   */
  updateFloatingLyricsButton: function(isVisible) {
    const button = document.getElementById(BetterLyrics.Constants.FLOATING_LYRICS_BUTTON_ID);
    if (button) {
      if (isVisible) {
        button.textContent = "关闭画中画";
        button.title = "关闭悬浮歌词画中画";
      } else {
        button.textContent = "悬浮歌词";
        button.title = "开启悬浮歌词画中画";
      }
    }
  },

  /**
   * 使元素可拖拽
   * @param {HTMLElement} element - 要拖拽的元素
   * @param {HTMLElement} handle - 拖拽手柄
   */
  makeDraggable: function(element, handle) {
    let isDragging = false;
    let currentX;
    let currentY;
    let initialX;
    let initialY;
    let xOffset = 0;
    let yOffset = 0;

    handle.addEventListener("mousedown", dragStart);
    document.addEventListener("mousemove", drag);
    document.addEventListener("mouseup", dragEnd);

    function dragStart(e) {
      // 如果点击的是控制按钮，不启动拖拽
      if (e.target.classList.contains("blyrics-floating-control-button") || 
          e.target.classList.contains("blyrics-floating-resize-handle")) {
        return;
      }
      
      initialX = e.clientX - xOffset;
      initialY = e.clientY - yOffset;
      
      isDragging = true;
      element.classList.add("dragging");
      e.preventDefault();
    }

    function drag(e) {
      if (isDragging) {
        e.preventDefault();
        currentX = e.clientX - initialX;
        currentY = e.clientY - initialY;

        xOffset = currentX;
        yOffset = currentY;

        element.style.transform = `translate(${currentX}px, ${currentY}px)`;
      }
    }

    function dragEnd(e) {
      if (isDragging) {
        initialX = currentX;
        initialY = currentY;
        isDragging = false;
        element.classList.remove("dragging");
      }
    }
  },
};

/**
 * Returns the position and dimensions of a child element relative to its parent.
 *
 * @param {Element} parent - The parent element
 * @param {Element} child - The child element
 * @returns {DOMRect} Rectangle with relative position and dimensions
 */
function getRelativeBounds(parent, child) {
  const parentBound = parent.getBoundingClientRect();
  const childBound = child.getBoundingClientRect();
  return new DOMRect(childBound.x - parentBound.x, childBound.y - parentBound.y, childBound.width, childBound.height);
}

/**
 * Converts CSS duration value to milliseconds.
 *
 * @returns {number} Duration in milliseconds
 */
function toMs(cssDuration) {
  if (cssDuration.endsWith("s")) {
    return parseFloat(cssDuration.slice(0, -1)) * 1000;
  } else if (cssDuration.endsWith("ms")) {
    return parseFloat(cssDuration.slice(0, -2));
  }
}

/**
 * Forces a reflow/repaint of the element by accessing its offsetHeight.
 *
 * @param {HTMLElement} elt - Element to reflow
 */
function reflow(elt) {
  void elt.offsetHeight;
}
