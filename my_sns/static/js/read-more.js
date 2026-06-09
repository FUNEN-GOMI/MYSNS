const $rmLikeButton = document.querySelectorAll(".rm-like-button");
if ($rmLikeButton) {
  $rmLikeButton.forEach(button => likeCount(button));
}


postDisplay(currentUserName, ".rm-reply-cover", "/data/reply");
if ( document.querySelector("#rm-submit")) {
  postOps("#rm-submit", "#rm-reply", readMorePostIdJs, postDisplay, currentUserName, ".rm-reply-cover", "/data/reply");
  fileButton(".PostMediaButton", "#rmPostMedia");
}

const $rmPostContent = document.querySelector("#rmPostContent");
const $rmSubmit = document.querySelector("#rm-submit");
const $rmTextContentCounter = document.querySelector(".rm-textContent-counter");


$rmPostContent.addEventListener("input", () => {
  $rmTextContentCounter.textContent = `${$rmPostContent.value.length}/${postMaxLength}`;
  if ($rmPostContent.value.length > postMaxLength) {
    $rmTextContentCounter.style.color = "red";
    $rmSubmit.disabled = true;
    return
  }
  $rmTextContentCounter.style.color = "#3e3e3e";
  $rmSubmit.disabled = false;
});

