const $searchButton = document.querySelector(".search-button");
$searchButton.addEventListener("click", () => {
  idCount = null;
  searchGet();
});

idCount = null;
let searchSplit = null;
const searchGet = () => {
  const searchInputVal = document.querySelector("#search-input").value;
  // .trim()で前後のスペースを削除できる
  idCount = null
  if (searchInputVal.trim() === "") {
    // indexPostDisplay("/data/posts");
    return;
  }
  // 正規表現で半角,全角のスペース+タブ,改行のいずれかでスプリット
  searchSplit = searchInputVal.split(/\s+/);
  indexPostDisplay("/data/search_post", searchSplit);
}


const indexPostDisplay = (fetchUrl, search = null) => {
  console.log(fetchUrl)
  const $postContainer = document.querySelector("#search-post-container");
  let dataOptions = {method: "GET"}
  if (fetchUrl === "/data/posts") {
    return;
  }else {
    if (idCount === null) {
      $postContainer.innerHTML = "";
      dataOptions = {method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
          search : search,
        })}
    }
    
    if (idCount !== null) {
      dataOptions = {method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
          search : search,
          id_pointer : idCount,
        })}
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
      console.log(posts.error);
    }
    if ( Array.isArray(posts) && posts.length > 0 ) {
      posts.forEach((post, i) => {
        postTemplate(currentUserName, $postContainer, post);
        if (idCount === null || post.post_id < idCount) {
          idCount = post.post_id;
        }
        if (posts.length - 1 === i) {
          console.log(idCount);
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
      indexPostDisplay(fetchUrl, searchSplit);
      $main.removeEventListener("scroll", ThisEvent);
    }
  }

  $main.addEventListener("scroll", ThisEvent);
}

