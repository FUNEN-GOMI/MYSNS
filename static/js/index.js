

//Ajax
idCount = null

//ホームのポスト表示
const indexPostDisplay = (fetchUrl) => {
  const $postContainer = document.querySelector("#posts_container");
  
  //postContainer要素の中身をリセット
  if (idCount === null) {
    $postContainer.innerHTML = "";
  }
  
  let dataOptions = {method: "GET"}
  if (idCount !== null) {
    dataOptions = {method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({
        id_pointer : idCount,
      })}
  }

  fetch(fetchUrl, dataOptions)
  // jsonの文字列からjs用コードに解析
  .then(response => {
    return response.json();
  })
  // 次の.thenに結果を引き継ぐ
  .then(posts => {
    if (posts.error) {
      console.log(posts.error);
    }
    if ( Array.isArray(posts) && posts.length > 0 ) {
      posts.forEach((post, i) => {
        postTemplate(currentUserName, $postContainer, post);
        if (idCount === null || post.post_id < idCount) {
          idCount = post.post_id;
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
      indexPostDisplay(fetchUrl);
      $main.removeEventListener("scroll", ThisEvent);
    }
  }

  $main.addEventListener("scroll", ThisEvent);
}




// 初回実行
// postDisplay(currentUserName, "#posts_container", "/data/posts");
document.addEventListener("DOMContentLoaded", () => {
  indexPostDisplay("/data/posts");
});


const $PostDisplaySelector = document.querySelector(".post-display-selector")
if ($PostDisplaySelector) {
  const $userPostsDisplay = $PostDisplaySelector.querySelector("#user-posts-display");
const $userLikesDisplay = $PostDisplaySelector.querySelector("#user-likes-display");
const $buttonSelector = $PostDisplaySelector.querySelector("#button-selector");
const $BSGradient = $PostDisplaySelector.querySelector(".BS-gradient");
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


  const PDButtonEvent = (buttonName, fetchUrl) => {
    const Button = document.querySelector(buttonName);
    Button.addEventListener("click", () => {
      
      if (ThisEvent !== null) {
        $main.removeEventListener("scroll", ThisEvent);
      }
      buttonSelectorBound(Button);
      idCount = null;
      indexPostDisplay(fetchUrl);

    });
  }

  //初回実行
  buttonSelectorBound($userPostsDisplay);
  window.addEventListener("resize", () => {
    buttonSelectorBound(buttonNameStack);
  });

  PDButtonEvent("#user-posts-display", "/data/posts");
  if ($userLikesDisplay) {
    PDButtonEvent("#user-likes-display", "/data/followees_post");
  }
} 
