class PageAction_RedMine {
  static OnExtend(url) {
    if (
      !(
        url.startsWith("https://**********.com/") ||
        url.startsWith("https://**********.com/") ||
        url.startsWith("https://redmine.**********/") ||
        url.startsWith("https://redmine.**********/")
      )
    )
      return;

    const key = Define.getEnableKey(Define.page.redmine);
    chrome.storage.local.get([key], function (items) {
      let enable = items[key];
      if (enable === false) return;
      PageAction_RedMine.DoExtend(url);
    });
  }

  static DoExtend(url) {
    PageAction_RedMine.CopyButton(url);
    PageAction_RedMine.Movie(url);
    PageAction_RedMine.PreviewAttachment(url);
    PageAction_RedMine.QueryAdddon(url);
    PageAction_RedMine.SlackThread(url);
  }

  static CopyButton(url) {
    let parent = $(".subject h3").parent().get(0);
    if (parent == undefined) return;

    // data copy button
    let dataUrlButton = document.createElement("button");
    dataUrlButton.innerText = "Copy Data";
    dataUrlButton.classList = "ner-button-undefined";
    dataUrlButton.onclick = function () {
      var url = window.location.href;
      let index = url.indexOf("?");
      if (index != -1) {
        url = url.substring(0, index);
      }
      CommonLib.SetCipBorad($(".subject h3").get(0).innerText + "\n" + url);
      dataUrlButton.innerText = "data copied!";
    };
    parent.appendChild(dataUrlButton);

    // data copy button
    let dataLinkButton = document.createElement("button");
    dataLinkButton.innerText = "Copy Link";
    dataLinkButton.classList = "ner-button-undefined";
    dataLinkButton.onclick = async function () {
      var url = window.location.href;
      let index = url.indexOf("?");
      if (index != -1) {
        url = url.substring(0, index);
      }
      const title = $(".subject h3").get(0).innerText;
      const textHtml = '<a href="' + url + '" target="_blank">' + title + '</a>';
      const textPlain = title + ":" + url;
      console.log(textHtml);
      CommonLib.SetClipBoardData(textHtml, textPlain);
      dataLinkButton.innerText = "link copied!";
    };
    parent.appendChild(dataLinkButton);

    // url copy button
    let copyUrlButton = document.createElement("button");
    copyUrlButton.innerText = "Copy URL";
    copyUrlButton.classList = "ner-button-undefined";
    copyUrlButton.onclick = function () {
      var url = window.location.href;
      let index = url.indexOf("?");
      if (index != -1) {
        url = url.substring(0, index);
      }
      CommonLib.SetCipBorad(url);
      copyUrlButton.innerText = "url copied!";
    };
    parent.appendChild(copyUrlButton);

    // title copy button
    let copyTitleButton = document.createElement("button");
    copyTitleButton.innerText = "Copy Title";
    copyTitleButton.classList = "ner-button-undefined";
    copyTitleButton.onclick = function () {
      CommonLib.SetCipBorad($(".subject h3").get(0).innerText);
      copyTitleButton.innerText = "title copied!";
    };
    parent.appendChild(copyTitleButton);
  }

  static Movie(url) {
    if (!url.match(/attachments/)) return;

    // get
    let movieContainer = $(".filecontent-container");
    if (movieContainer.length <= 0) return;

    // data
    let movie = movieContainer.find("video");
    if (movie.length <= 0) return;
    let movieUrl = movie.attr("src");

    // remove
    movieContainer.remove();

    // add new video
    console.log($("#content").get(0));
    let content = $("#content").get(0);
    let newVideo = document.createElement("video");
    newVideo.src = movieUrl;
    newVideo.setAttribute("controls", "");
    newVideo.muted = true;
    newVideo.autoplay = true;
    $(newVideo).css({
      "max-width": "80vw",
      "max-height": "60vh",
    });
    content.appendChild(newVideo);

    document.addEventListener("keypress", (e) => {
      if (e.code === "KeyA") {
        newVideo.playbackRate -= 0.25;
      } else if (e.code === "KeyS") {
        newVideo.playbackRate = 1;
      } else if (e.code === "KeyD") {
        newVideo.playbackRate += 0.25;
      }
    });
    console.log("Movie");
  }

  static SlackThread(url) {
    if (url.includes("issues") == false) return;

    let slack = $(".issue .attributes span").filter((index, element) => {
      return element.textContent == "SLACK_THREAD_TS";
    });
    if (slack == undefined) return;

    let tsElement = slack.parent().parent().find(".value");
    tsElement.css("display", "none");
    let tsRaw = tsElement.text();
    let ts = tsRaw.replace(".", "");
    let slackUrl = "https://**********/p" + ts;

    let slackLink = document.createElement("a");
    slackLink = $(slackLink);
    slackLink.text(tsRaw);
    slackLink.attr("href", slackUrl);
    tsElement.parent().append(slackLink);
  }

  static PreviewAttachment(url) {
    $(".attachments .icon-attachment").each((index, element) => {
      $.ajax({
        type: "GET",
        url: element.href,
        success: function (data) {
          $(data).find(".filecontent").each((index, content) => {
            var tr = document.createElement("tr");
            $(tr).append(content);
            content = $(content)
            content.css({'max-width': '60%', 'max-height': '90vh'});
            $(element).parent().parent().parent().append(tr);
            content.attr("expand", 'false');
          });
        },
      });
    });
  }

  static QueryAdddon(url) {
    // body
    $("body").addClass("ner-extend-redmine").addClass("hideTable");

    // showFullTableButton
    let buttonParent = $(".queries").get(0);
    if (buttonParent == undefined) return;

    let showFullTableButton = document.createElement("button");
    showFullTableButton.innerText = "カラム再表示";
    showFullTableButton.classList = "showFullTableButton";
    showFullTableButton.onclick = function () {
      let body = $("body");
      if (body.hasClass("hideTable")) {
        body.removeClass("hideTable");
      } else {
        body.addClass("hideTable");
      }
    };
    buttonParent.append(showFullTableButton);

    PageAction_RedMine.QueryAdddon_Daruma();
    PageAction_RedMine.QueryAdddon_Soleil();
  }

  static QueryAdddon_Daruma() {
    // assigned name replace
    $(".assigned_to .user").each(function (index) {
      let name = $(this).get(0).innerText;
      name = name.replace("【**********】", "");
      name = name.replace("【**********】", "");
      name = name.replace("【**********】", "");
      name = name.replace(/\(@[a-z]+\.[a-z]+\)/, "");
      $(this).get(0).innerText = name;
    });

    // version replace
    $(".fixed_version a").each(function (index) {
      let version = $(this).get(0).innerText;
      version = version.replace("(※**********)", "");
      version = version.replace("pj-daruma - ", "");
      $(this).get(0).innerText = version;
    });
  }

  static QueryAdddon_Soleil() {
    // assigned name replace
    $(".assigned_to .user").each(function (index) {
      let name = $(this).get(0).innerText;
      name = name.replace("【**********】", "");
      name = name.replace("【**********】", "");
      name = name.replace("【**********】", "");
      name = name.replace(/\(@[a-z]+\.[a-z]+\)/, "");
      $(this).get(0).innerText = name;
    });

    // version replace
    $(".fixed_version a").each(function (index) {
      let version = $(this).get(0).innerText;
      version = version.replace("(**********)", "");
      version = version.replace("pj-********** - ", "");
      $(this).get(0).innerText = version;
    });

    // status
    $(".status a").each(function (index) {
      $(this).get(0).innerText = "Status";
    });

    // bug rank replace
    $("th.cf_2 a").each(function (index) {
      $(this).get(0).innerText = "R";
    });
    $("td.cf_2").each(function (index) {
      let rank = $(this).get(0).innerText;
      rank = rank.replace("：起動不能、進行不能", "");
      rank = rank.replace("：**********", "");
      rank = rank.replace("：**********", "");
      $(this).get(0).innerText = rank;
    });

    // 別ページを表示
    $(".note .external").each(function (index) {
      const $externalEl = $(this);

      const targetUrl = $externalEl.attr('href');

      var selector = "";
      if (targetUrl.startsWith("https://redmine.**********/")) selector = ".issue";

      if (selector == "") return;

      if (targetUrl) {
        const $btn = $('<button>', {
          text: '**********',
          class: 'ajax-modal-open-btn',
          click: function (e) {
            e.preventDefault();
            e.stopPropagation();

            const targetSelector = '.issue';
            AjaxModal.Open(targetUrl, targetSelector);
          }
        });

        $btn.css({
          'margin-left': '8px',
          'padding': '2px 6px',
          'font-size': '12px',
          'cursor': 'pointer',
          'background-color': '#f0f0f0',
          'border': '1px solid #ccc',
          'border-radius': '3px'
        });

        $externalEl.after($btn);
      }
    });

    if (!document.getElementById('github-pr-tooltip-style')) {
      const style = document.createElement('style');
      style.id = 'github-pr-tooltip-style';
      style.textContent = `
        .github-pr-tooltip {
          position: absolute;
          background-color: #24292e;
          color: #ffffff;
          padding: 8px 12px;
          border-radius: 6px;
          font-size: 13px;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
          z-index: 2147483647;
          pointer-events: none;
          opacity: 0;
          visibility: hidden;
          transition: opacity 0.2s, visibility 0.2s;
          white-space: nowrap;
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        }
        .github-pr-tooltip.show {
          opacity: 1;
          visibility: visible;
        }
        .github-pr-tooltip .pr-number {
          color: #58a6ff;
          font-weight: bold;
          margin-right: 6px;
        }
      `;
      document.head.appendChild(style);
    }

    const tooltip = document.createElement('div');
    tooltip.className = 'github-pr-tooltip';
    document.body.appendChild(tooltip);

    const prManager = new GitHubPRManager();

    $(".note .external").each(async function () {
      const $el = $(this);
      const targetUrl = $el.attr('href') || $el.text();

      if (targetUrl) {
        const prInfo = await prManager.getPRInfo(targetUrl);

        if (prInfo) {
          $el.css({
            'text-decoration': 'underline',
            'text-decoration-style': 'dotted',
            'text-decoration-color': '#58a6ff',
            'cursor': 'pointer'
          });

          $el.on('mouseenter', function (e) {
            tooltip.innerHTML = `<span class="pr-number">#${prInfo.number}</span>${prInfo.title}`;
            tooltip.classList.add('show');

            const rect = this.getBoundingClientRect();
            tooltip.style.left = (rect.left + window.scrollX) + 'px';
            tooltip.style.top = (rect.bottom + window.scrollY + 8) + 'px';
          });

          $el.on('mouseleave', function () {
            tooltip.classList.remove('show');
          });
        }
      }
    });
  }

}
