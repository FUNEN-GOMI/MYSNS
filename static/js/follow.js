const $PostDisplaySelector = document.querySelector(".post-display-selector")
if ($PostDisplaySelector) {
  const $userPostsDisplay = $PostDisplaySelector.querySelector("#user-posts-display");
  const $userLikesDisplay = $PostDisplaySelector.querySelector("#user-likes-display");
const $buttonSelector = $PostDisplaySelector.querySelector("#button-selector");
const $BSGradient = $PostDisplaySelector.querySelector(".BS-gradient");
let buttonNameStack = document.querySelector("#user-posts-display");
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


const PDButtonEvent = (buttonName, follow) => {
    const Button = document.querySelector(buttonName);
    Button.addEventListener("click", () => {
      buttonSelectorBound(Button);
      if (follow === "followee") {
        followee()
      }else if (follow === "follower") {
        follower()
      }
    });
  }


console.log(followPageUserId)
const fpFollowDisplay = document.querySelector("#follow-countainer");
const followee = () => {
  fetch ("/data/user_followees",
    {method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({
        follow_page_user_id : followPageUserId,
      })
      }
  )
  .then(msg => msg.json())
  .then(msgs => {
    fpFollowDisplay.innerHTML = "";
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
        //followee-cover
        const followeeNameCover = document.createElement("div");
        followeeNameCover.classList.add("followee-name-cover");
        //followee-nick-name
        const followeeNickName = document.createElement("p");
        followeeNickName.classList.add("follow-nick-name", "text-ellipsis");
        followeeNickName.textContent = msg.nick_name;
        //followee-user-name
        const followeeUserName = document.createElement("p");
        followeeUserName.classList.add("follow-user-name", "text-ellipsis");
        followeeUserName.textContent = `@${msg.user_name}`;
        //followee-user-text
        const followeeText = document.createElement("p");
        followeeText.textContent = msg.profile_text;
  
        followeeNameCover.appendChild(followeeNickName);
        followeeNameCover.appendChild(followeeUserName);
        followeeNameCover.appendChild(followeeText);
        followeeCover.appendChild(followeeAnchor);
        followeeCover.appendChild(followeeImg);
        followeeCover.appendChild(followeeNameCover);
        fpFollowDisplay.appendChild(followeeCover);
      });
    }else {
      fpFollowDisplay.innerHTML = "<p style='width: 100%; hight: 100%; text-align: center; margin: 10px; color: red;'>誰もフォローしていません</p>";
    }
    
  })
  .catch((error) => {
    console.log("エラー:", error)
  });
}

const follower = () => {
  fetch ("/data/user_followers",
    {method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({
        follow_page_user_id : followPageUserId,
      })
      }
  )
  .then(msg => msg.json())
  .then(msgs => {
    fpFollowDisplay.innerHTML = "";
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
        //followee-cover
        const followeeNameCover = document.createElement("div");
        followeeNameCover.classList.add("followee-name-cover");
        //followee-nick-name
        const followeeNickName = document.createElement("p");
        followeeNickName.classList.add("follow-nick-name", "text-ellipsis");
        followeeNickName.textContent = msg.nick_name;
        //followee-user-name
        const followeeUserName = document.createElement("p");
        followeeUserName.classList.add("follow-user-name", "text-ellipsis");
        followeeUserName.textContent = `@${msg.user_name}`;
        //followee-user-text
        const followeeText = document.createElement("p");
        followeeText.textContent = msg.profile_text;
  
        followeeNameCover.appendChild(followeeNickName);
        followeeNameCover.appendChild(followeeUserName);
        followeeNameCover.appendChild(followeeText);
        followeeCover.appendChild(followeeAnchor);
        followeeCover.appendChild(followeeImg);
        followeeCover.appendChild(followeeNameCover);
        fpFollowDisplay.appendChild(followeeCover);
      });
    }else {
      fpFollowDisplay.innerHTML = "<p style='width: 100%; hight: 100%; text-align: center; margin: 10px; color: red;'>誰もフォローしていません</p>";
    }
    
  })
  .catch((error) => {
    console.log("エラー:", error)
  });
}

console.log(URLvalue)
//初回実行
if (URLvalue === 0) {
  buttonSelectorBound($userPostsDisplay);
  followee()
}else if (URLvalue !== 0) {
  buttonSelectorBound($userLikesDisplay);
  follower()
}

window.addEventListener("resize", () => {
  buttonSelectorBound(buttonNameStack);
});


PDButtonEvent("#user-posts-display", "followee");
PDButtonEvent("#user-likes-display", "follower");


}