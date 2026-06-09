const postOps = (postButtonId, postFormId, parentPostId) => {
  const $postButton = document.querySelector(postButtonId);
  //fromのid名はpost_formにする
  //form bodyのnameを"PostContent"にする
  //form mediaのnameを"PostMedia"にする
  //formData.append("parent_post_id", parentPostId)
  $button.addEventListener("click", () => {
    $form = document.querySelector(postFormId);
    formData = new FormData($form);
    if (parentPostId) {
      formData.append("parent_post_id", parentPostId);
    }
    //readmoreはpostId取得
    fetch("/data/create_post", {
      method: "POST",
      body: formData
    })
    .catch((error) => {
      console.log("送信失敗",error);
    });

  });
}
