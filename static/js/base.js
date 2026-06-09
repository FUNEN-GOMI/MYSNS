const UrlPath = window.location.pathname


// #post-formがあればポスト投稿
if (document.querySelector("#post-form")) {
  fileButton("#PostMediaButton", "#basePostMedia");
  postOps("#submit-button", "#post-form", null);
}


const $postFormBG = document.querySelector(".post-form-background");
const $postFormTrigger = document.querySelector(".post-form-trigger");
const $postCancel = document.querySelector(".post-cancel");
const $textCounter = document.querySelector(".textContent-counter");

// ポスト投稿用要素の表示・非表示
if ($postFormBG) {
  const $postFormCover = $postFormBG.querySelector(".post-form-cover");
  const $submitButton = $postFormBG.querySelector("#submit-button");
  $postFormTrigger.addEventListener("click", () => {
    console.log("textCounter")
    $textCounter.textContent = "0/250"
    $textCounter.style.color = "#3e3e3e";
    $postFormBG.style.display = "flex";
    setTimeout(() => {
      $postFormBG.style.opacity = "1";
    }, 10);
  });
  $postFormBG.addEventListener("click", () => {
    const postForm = document.querySelector("#post-form");
    $postFormBG.style.opacity = "0";
    postForm.reset();
    setTimeout(() => {
      $postFormBG.style.display = "none";
    }, 300);
  });

  $postCancel.addEventListener("click", () => {
    const postForm = document.querySelector("#post-form");
    $postFormBG.style.opacity = "0";
    postForm.reset();
    setTimeout(() => {
      $postFormBG.style.display = "none";
    }, 300);
  });
  
  $submitButton.addEventListener("click", () => {
    $postFormBG.style.opacity = "0";
    setTimeout(() => {
      $postFormBG.style.display = "none";
    }, 300);
  });
  $postFormCover.addEventListener("click", (e) => {
    e.stopPropagation();
  });
}

// ポストの文字数制限カウンター
const $basePostContent = document.querySelector("#basePostContent");
const $submitButton = document.querySelector("#submit-button");
if ($basePostContent) {
  $basePostContent.addEventListener("input", () => {
  
    $textCounter.textContent = `${$basePostContent.value.length}/${postMaxLength}`;
    if ($basePostContent.value.length > postMaxLength) {
      $textCounter.style.color = "red";
      $submitButton.disabled = true;
      return
    }
    $textCounter.style.color = "#3e3e3e";
    $submitButton.disabled = false;
  });
}


const followDisplay = document.querySelector(".followee-display");

if (followDisplay) {
  fetch ("/data/user_followees")
  .then(msg => msg.json())
  .then(msgs => {
    followDisplay.innerHTML = "";
    console.log(msgs);
    if (Array.isArray(msgs) && msgs.length > 0) {
      msgs.forEach(msg => {
        const followeeCover = document.createElement("div");
        followeeCover.classList.add("followee-cover", "flex-box", "trans300");
        //followee-anchor
        const followeeAnchor = document.createElement("a");
        followeeAnchor.classList.add("followee-anchor");
        followeeAnchor.href = `/user_page/${msg.user_name}`
        //followee-img
        const followeeImg = document.createElement("img");
        followeeImg.classList.add("user-img", "icon");
        followeeImg.src = `../static/img/profile_img/${ msg.profile_img}`;
        //followee
        const followeeNameCover = document.createElement("div");
        followeeNameCover.classList.add("followee-name-cover");
        //followee-nick-name
        const followeeNickName = document.createElement("p");
        followeeNickName.classList.add("follow-nick-name", "text-ellipsis");
        followeeNickName.textContent = msg.nick_name;
        //followee-user-name
        const followeeUserName = document.createElement("p");
        followeeUserName.classList.add("follow-user-name", "text-ellipsis");
        followeeUserName.textContent = `@${msg.user_name}`
  
        followeeNameCover.appendChild(followeeNickName);
        followeeNameCover.appendChild(followeeUserName);
        followeeCover.appendChild(followeeAnchor);
        followeeCover.appendChild(followeeImg);
        followeeCover.appendChild(followeeNameCover);
        followDisplay.appendChild(followeeCover);
      });
    }else {
      followDisplay.innerHTML = "<p style='width: 100%; hight: 100%; text-align: center; margin: 10px; color: red;'>誰もフォローしていません</p>";
    }
    
  })
  .catch((error) => {
    console.log("エラー:", error)
  });
}






