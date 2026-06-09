



const $PostDisplaySelector = document.querySelector(".post-display-selector")
const $userPostsDisplay = $PostDisplaySelector.querySelector("#user-posts-display");
const $userLikesDisplay = $PostDisplaySelector.querySelector("#user-likes-display");
const $buttonSelector = $PostDisplaySelector.querySelector("#button-selector");
const $BSGradient = $PostDisplaySelector.querySelector(".BS-gradient");
const $followButton = document.querySelector(".follow-button");
let buttonNameStack = document.querySelector("#user-posts-display");
//クリックされたボタン要素までbuttonSelectorを移動
const buttonSelectorBound = (CompElm) => {
  buttonNameStack = CompElm;
  console.log(buttonNameStack);
  const postDisplayBounding = $PostDisplaySelector.getBoundingClientRect();
  const compElmBound = CompElm.querySelector("p").getBoundingClientRect()
  $BSGradient.style.width = `${postDisplayBounding.width}px`;
  $BSGradient.style.left = `${postDisplayBounding.left - compElmBound.left}px`
  $buttonSelector.style.left = `${compElmBound.left - postDisplayBounding.left}px`;
$buttonSelector.style.width = `${compElmBound.width}px`
}














//Ajax



idCount = null

//ホームのポスト表示
const upPostDisplay = (fetchUrl) => {
  const $postContainer = document.querySelector("#up-posts-cover");
  
  //postContainer要素の中身をリセット
  let dataOptions = {method: "GET"}
  if (idCount === null) {
    $postContainer.innerHTML = "";
    if (fetchUrl === "/data/user_posts") {
      dataOptions = {method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
          user_page_user_id : userPageUserId,
        })
      }
    }else if (fetchUrl === "/data/user_likes") {
    dataOptions = {method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({
        user_page_user_id : userPageUserId,
      })
      }
    }
  }else if (idCount !== null) {
    if (fetchUrl === "/data/user_posts") {
      dataOptions = {method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
          user_page_user_id : userPageUserId,
          id_pointer : idCount,
        })
      }
    }else if (fetchUrl === "/data/user_likes") {
    dataOptions = {method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({
        user_page_user_id : userPageUserId,
        id_pointer : idCount,
      })
      }
    }
  }
  fetch(fetchUrl, dataOptions)
  // jsonの文字列からjs用コードに解析
  .then(response => {
    return response.json();
  })
  // 次の.thenに結果を引き継ぐ
  .then(posts => {
    if (posts.error) {
    }
    if ( Array.isArray(posts) && posts.length > 0 ) {
      posts.forEach((post, i) => {
        postTemplate(currentUserName, $postContainer, post);
        if (fetchUrl === "/data/user_posts") {
          if (idCount === null || post.post_id < idCount) {
            idCount = post.post_id;
          }
        }else if (fetchUrl === "/data/user_likes") {
          if (idCount === null || post.like_checker < idCount) {
            idCount = post.like_checker;
          }
        }
        
        if (posts.length - 1 === i) {
          scrollEvent(fetchUrl);
        }
      });
    }
  })
  .catch((error) => {
    console.log("like送信失敗",error);
  });

}

let ThisEvent = null;
const $main = document.querySelector(".main-content");
//スクロールイベント
const scrollEvent = (fetchUrl) => {
  if (ThisEvent !== null) {
    $main.removeEventListener("scroll", ThisEvent);
  }

  ThisEvent = () => {
    let mainHeight = $main.scrollHeight;
    let mainClientHeight = $main.clientHeight;
    let mainTop = $main.scrollTop;
    let mainY = mainHeight - (mainClientHeight + mainTop);
    if (mainY <= 300) {
      upPostDisplay(fetchUrl);
      $main.removeEventListener("scroll", ThisEvent);
    }
  }

  $main.addEventListener("scroll", ThisEvent);
}




//ボタンがクリックされたらfetchUrlのpostDisplayを実行
const PDButtonEvent = (buttonName, fetchUrl,) => {
  
  const Button = document.querySelector(buttonName);
  Button.addEventListener("click", () => {
    if (ThisEvent !== null) {
      $main.removeEventListener("scroll", ThisEvent);
    }
    idCount = null;
    buttonSelectorBound(Button);
    upPostDisplay(fetchUrl, currentUserName)
    // postDisplay(currentUserName, "#up-posts-cover", fetchUrl);
  });
}

//初回実行
// postDisplay(currentUserName, "#up-posts-cover", "/data/user_posts");
upPostDisplay("/data/user_posts");
buttonSelectorBound($userPostsDisplay);

PDButtonEvent("#user-posts-display", "/data/user_posts");
PDButtonEvent("#user-likes-display", "/data/user_likes");

window.addEventListener("resize", () => {
  buttonSelectorBound(buttonNameStack);
});

// 文字数制限関数
const profEditCounter = (inputName, maxLength, counterName, buttonName) => {
  const input = document.querySelector(`[name = ${inputName}]`);
  const counter = document.querySelector(counterName);
  const button = document.querySelector(buttonName);
  input.addEventListener("input", () => {
    counter.textContent = `${input.value.length}/${maxLength}`
    if (input.value.length > maxLength) {
      counter.style.color = "red";
      button.disabled = true;
    }else {
      counter.style.color = "#3e3e3e";
      button.disabled = false;
    }
  });
}
const $imgData = document.querySelector("[data-src]");
if ($imgData) {
  const imgSrc = $imgData.getAttribute("data-src");
  $imgData.src = imgSrc;
}

const preview = (file, imgDataName, imgAttribute) => {
  const file_extension = ["jpg", "jpeg", "png", "gif"];
  const thisFile = file.files[0];
  const fileExtension = file.value.split(".");
  const imgData = document.querySelector(imgDataName);
  const imgAtt = $imgData.getAttribute(imgAttribute);
  if ((file.value !== "") && (file_extension.includes(fileExtension[fileExtension.length - 1]))) {
    imgData.src = URL.createObjectURL(thisFile);
  } else {
    imgData.src = imgAtt;
  }
}

//もしユーザーページがカレントユーザーのものだったら
const $profEditSubmit = document.querySelector("#prof-edit-submit");
if ($profEditSubmit) {
  // 初期文字数カウント
  const $nickNameCounter = document.querySelector(".nick-name-counter");
  const nickName = document.querySelector("[name = nick-name]");
  $nickNameCounter.textContent = `${nickName.value.length}/50`;

  const $profileTextCounter = document.querySelector(".profile-text-counter");
  const profileText = document.querySelector("[name = profile-text]");
  $profileTextCounter.textContent = `${profileText.value.length}/250`;
  const nickNameMax = 50;
  const profTextMax = 250

  // 文字数カウント
  profEditCounter("nick-name", nickNameMax, ".nick-name-counter", "#prof-edit-submit");
  profEditCounter("profile-text", profTextMax, ".profile-text-counter", "#prof-edit-submit");

  // 改行禁止
  profileText.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      return
    }
  });

  //表示非表示
  const $editForm = document.querySelector(".account-edit-form");
  const $editButton = document.querySelector(".edit-button");
  
  const editInputVal = $editForm.elements["nick-name"];
  const editTextVal = $editForm.elements["profile-text"];
  const $profEditBG = document.querySelector(".profile-edit-background");
  const $profEdit = $profEditBG.querySelector(".profile-edit");
  const $profEditCancel = $profEditBG.querySelector("#prof-edit-cancel");
  if ($editButton) {
    $editButton.addEventListener("click", () => {
      $editForm.reset()
      $nickNameCounter.textContent = `${editInputVal.value.length}/${nickNameMax}`;
      $profileTextCounter.textContent = `${editTextVal.value.length}/${profTextMax}`;
      $nickNameCounter.style.color = "#3e3e3e";
      $profileTextCounter.style.color = "#3e3e3e";
      $profEditBG.style.display = "flex";
      setTimeout(() => {
        $profEditBG.style.opacity = "1";
      }, 10);
    });
    $profEditBG.addEventListener("click", () => {
      const postForm = document.querySelector("#post-form");
      $profEditBG.style.opacity = "0";
      postForm.reset();
      setTimeout(() => {
        $profEditBG.style.display = "none";
      }, 300);
    });
  }
  
  $profEditCancel.addEventListener("click", () => {
    const postForm = document.querySelector("#post-form");
    $profEditBG.style.opacity = "0";
    postForm.reset();
    setTimeout(() => {
      $profEditBG.style.display = "none";
    }, 300);
  });
  
  $profEdit.addEventListener("click", (e) => {
    e.stopPropagation();
  });

  // prof-text max250
  $profEditSubmit.addEventListener("click", () => {
    if (nickName.value.length <= nickNameMax && profileText.value.length <= profTextMax) {
      const editFormData = new FormData($editForm);
      // フォームデータをコンソールに出力
      for (let [name, value] of editFormData.entries()) {
      }
      //フェッチ
      fetch("/data/update", {
      method: "POST",
      body: editFormData
    })
      .then(msg => {
        window.location.reload()
      })
      .catch(error => {
        console.error("Error during fetch:", error);})
    }
  }); 
}


if ($followButton) {
  if (followCK === 1) {
    $followButton.innerHTML = 'フォロー中';
  }else {
    $followButton.innerHTML = 'フォロー';
  }

  $followButton.addEventListener("click", () => {
    fetch("/data/follow_count", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({"user-page-user-id": userPageUserId})
    })
    .then(msg => msg.json())
    .then(msg => {
      if (msg.url){
        location.assign(msg.url);
      }
      if (msg.result) {
        if (msg.result === "add") {
          $followButton.innerHTML = 'フォロー中';
        }else {
          $followButton.innerHTML = 'フォロー';
        }
      }
      else {
        console.log(msg)
      }
    })
  });
}