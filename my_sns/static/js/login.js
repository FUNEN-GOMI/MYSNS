const pwView = () => {
  const $inline = document.querySelector(".view-eye");
  const $input = document.querySelector("#password");
  if ($input.type === "password") {

    console.log("text");
    $input.type = "text";
    $inline.classList.remove("fa-regular");
    $inline.classList.remove("fa-eye");
    $inline.classList.add("fa-solid");
    $inline.classList.add("fa-eye-slash");

  }else if ($input.type === "text"){

    console.log("password");
    $input.type = "password";
    $inline.classList.remove("fa-solid");
    $inline.classList.remove("fa-eye-slash");
    $inline.classList.add("fa-regular");
    $inline.classList.add("fa-eye");

  }
}