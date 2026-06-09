const postMaxLength = 250;

//sendPost
const postOps = (postButtonId, postFormId, parentPostId, callback, callbackOpt1 = null, callbackOpt2 = null, callbackOpt3 = null) => {
  
  const $postButton = document.querySelector(postButtonId);
  //form bodyのnameを"PostContent"にする
  //form mediaのnameを"PostMedia"にする
  //formData.append("parent_post_id", parentPostId)
  $postButton.addEventListener("click", () => {
    const $form = document.querySelector(postFormId);
    const formData = new FormData($form);
    console.log("フォームデータ",formData.value);
    if (parentPostId) {
      formData.append("parent_post_id", parentPostId);
    }
    //readmoreはpostId取得
    fetch("/data/create_post", {
      method: "POST",
      body: formData
    })
    .then(msg => msg.json())
    .then(msg => {
      if (msg.url){
        location.assign(msg.url);
      }
      $form.reset();
      //適切にsubmitされた後コールバック関数を実行
      if (callback) {
        callback(callbackOpt1, callbackOpt2, callbackOpt3);
      }
    })
    .catch((error) => {
      console.log("送信失敗",error);
    });
  });
}




// post作成

const postTemplate = (curUserName, $postContainer, post) => {
  const $postCover = document.createElement("div");
  $postCover.classList.add("post-cover");
  //post_link
  const $PostLink = document.createElement("a");
  $PostLink.href=`/${post.post_id}/read_more`;
  $PostLink.role="button";
  $PostLink.classList.add("post-link");
  //post_content
  const $PostContent = document.createElement("div");
  $PostContent.classList.add("post-content", "justify-left");
  //post_data
  const $PostData = document.createElement("div");
  $PostData.classList.add("post-data");
  //user_id
  const $UserId = document.createElement("a");
  $UserId.href = `/user_page/${ post.user_name }`
  $UserId.innerHTML = `<img class='user-img icon trans300' src='../static/img/profile_img/${ post.profile_img}'>`;
  //user_name
  const $NickName = document.createElement("a");
  $NickName.classList.add("nick-name", "text-ellipsis", "trans300", "flex-box");
  $NickName.href = `/user_page/${ post.user_name }`;
  $NickName.textContent = post.nick_name;

  //post_body
  const $PostBody = document.createElement("P");
  $PostBody.classList.add("post-body");
  $PostBody.textContent = post.body;

  //post_menu
  const $PostMenu = document.createElement("div");
  $PostMenu.classList.add("post-nav", "justify-around", "flex-box");
  //$PostLikeButton`/${post.post_id}/read_more`
  const $PostLikeButton = document.createElement("button");
  $PostLikeButton.classList.add("flex-box", "post-like-button", "justify-center");
  $PostLikeButton.value = post.post_id;
  $PostLikeButton.role = "button";
  
  if (post.already_like !== false) {
    $PostLikeButton.innerHTML = `<i class="fa-solid fa-heart trans300" style="-webkit-text-stroke: none; color: #ff1a5b;"></i>${post.like_counter}`;
  } else {
    $PostLikeButton.innerHTML = `<i class="fa-solid fa-heart trans300" style="-webkit-text-stroke: 1px #777; color: #ff1a5b00;"></i>${post.like_counter}`;
  }
  //post_menu_comment_counter
  const $PostMenuCoCo = document.createElement("p");
  $PostMenuCoCo.innerHTML = `<small class="flex-box"><i class="fa-solid fa-message"></i>${post.comment_counter}</small>`;
  //post_menu_paragraph
  const $PostMenuParagraph = document.createElement("p");
  $PostMenuParagraph.innerHTML = `<small>${post.created_at}</small>`;
  

  $postCover.appendChild($PostLink);
  $postCover.appendChild($PostContent);
  $postCover.appendChild($PostMenu);
  $PostContent.appendChild($UserId);
  $PostContent.appendChild($PostData);
  $PostData.appendChild($NickName);
  $PostData.appendChild($PostBody);
  //post_img
  if (post.media_url !== null){
    const $PostImg = document.createElement("img");
    $PostImg.src = `../static/img/post_img/${post.media_url}`;
    $PostData.appendChild($PostImg);
  }
  $PostMenu.appendChild($PostLikeButton);
  $PostMenu.appendChild($PostMenuCoCo);
  $PostMenu.appendChild($PostMenuParagraph);
  
  // delete
  if (curUserName === post.user_name) {
    const $PostDeleteButton = document.createElement("a");
    $PostDeleteButton.classList.add("post-delete-button");
    $PostDeleteButton.href=`/${post.post_id}/delete_post`;
    $PostDeleteButton.innerHTML = '<i class="fa-solid fa-trash trans300"></i>';
    $postCover.appendChild($PostDeleteButton);
  }

  $postContainer.appendChild($postCover);
  likeCount($PostLikeButton);
  //button event
}

// ポスト表示
const postDisplay = (curUserName, containerName, fetchUri = "/data/posts") => {
  const $postContainer = document.querySelector(containerName);
  //postContainer要素の中身をリセット
  $postContainer.innerHTML = "";
  let dataOptions = {method: "GET"}
  // リクエストのオプション
  if (fetchUri === "/data/reply") {
    dataOptions = {method: "POST",
      headers: {"Content-Type": "application/json"},//json形式で送信
      //JSON.stringifyには{ a : b }のような形で渡す
      body: JSON.stringify({
        read_more_post_id_js : readMorePostIdJs,
      })
      }
    
  }

  fetch(fetchUri, dataOptions)
  // jsonの文字列からjs用コードに解析
  .then(response => response.json())
  // 次の.thenに結果を引き継ぐ
  .then(posts => {  
    if (posts.error) {
      console.log(posts.error)
    }
    if ( Array.isArray(posts) && posts.length > 0 ) {
      posts.forEach((post) => {
        postTemplate(curUserName, $postContainer, post);
      });
    }else {
      $postContainer.innerHTML = "<p style='width: 100%; hight: 100%; text-align: center; margin: 10px; color: #3e3e3e;'>投稿はありません</p>";
    }
  })
  .catch((error) => {
    console.log("like送信失敗",error)
  });
}



const scrollImport = (scrollElm, curUserName, containerName, fetchUri) => {
  console.log(nextIndex)
  const scrollElement = document.querySelector(scrollElm);
  const onScroll = () => {
    let elmScrollHight = scrollElement.scrollHeight;
    let elmOffsetHight = scrollElement.offsetHeight;
    let elmScrTop = scrollElement.scrollTop;
    
    if ((elmScrollHight - (elmOffsetHight + elmScrTop)) < 100) {
      console.log("next")
      scrollElement.removeEventListener("scroll", onScroll)
      return nextPostDisplay(curUserName, containerName, fetchUri);
    }
  }

  scrollElement.addEventListener("scroll",onScroll);
}


//いいね数カウント関数
const likeCount = (buttonName) => {
  buttonName.addEventListener("click", () => {
    fetch("/data/like_count", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({post_id: buttonName.value})
    })
    .then(msg => msg.json())
    .then(msg => {
      if (msg.url) {
        location.assign(msg.url);
      } else {
        if (msg.already_like !== false){
          buttonName.innerHTML = `<i class="fa-solid fa-heart trans300" style="-webkit-text-stroke: none; color: #ff1a5b;"></i>${msg.post_like}`
        } else {
          buttonName.innerHTML = `<i class="fa-solid fa-heart trans300" style="-webkit-text-stroke: 1px #777; color: #ff1a5b00;"></i>${msg.post_like}`
        }
        
      }
    })
    .catch((error) => {
      console.log("like送信失敗",error)
    });
  });
}


// input file fileName非表示

const fileButton = (buttonName, inputName) => {
  const button = document.querySelector(buttonName);
  const input = document.querySelector(inputName);
  button.addEventListener("click", () => {

    if (inputName) {
      input.click();
    }
  });
}

//画像ファイルその場でプレビュー
const postPreview = (file, previewCoverName, submitButtonName) => {
  const file_extension = ["jpg", "jpeg", "png", "gif"];
  const previewCover = document.querySelector(previewCoverName);
  const $submitButton = document.querySelector(submitButtonName);

  const thisFile = file.files[0];
  const fileExtension = file.value.split(".");
  if ((file.value !== "") && (file_extension.includes(fileExtension[fileExtension.length - 1]))) {
    previewCover.innerHTML = `
    <div>
      <button class="preview-cancel" type="button"><p class="trans300">×</p></button>
      <img src="${URL.createObjectURL(thisFile)}" >
    </div>
    `;
    const previewCancel = previewCover.querySelector(".preview-cancel");
    previewCancel.addEventListener("click", () => {
      file.value="";
      previewCover.innerHTML = "";
    });
  } else {
    previewCover.innerHTML = "";
    
  }

  $submitButton.addEventListener("click", () => {
    previewCover.innerHTML = ""
  });
}


windowWidthCheck = () => {
  let windowWidth = null;
  const $body = document.querySelector("body");
  windowWidth = window.innerWidth
    if (windowWidth >= 980) {
      if (!$body.classList.contains("Wide-display")) {
        $body.classList.remove(...$body.classList)
        $body.classList.add("Wide-display");
      }
    }
    if (windowWidth < 980 && windowWidth >= 610) {
      if (!$body.classList.contains("Middle-display")) {
        $body.classList.remove(...$body.classList)
        $body.classList.add("Middle-display");
      }
    }
    if (windowWidth < 610) {
      if (!$body.classList.contains("Narrow-display")) {
        $body.classList.remove(...$body.classList)
        $body.classList.add("Narrow-display");
      }
    }
}




document.addEventListener("DOMContentLoaded", () => {
  windowWidthCheck();
  window.addEventListener('resize', () => {
    windowWidthCheck();
  });
});

