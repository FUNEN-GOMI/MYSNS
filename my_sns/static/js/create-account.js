const $imgData = document.querySelector("[data-src]");
  const imgSrc = $imgData.getAttribute("data-src");
  $imgData.src = imgSrc;

const preview = (file) => {
  
  const file_extension = ["jpg", "jpeg", "png", "gif"];
  const thisFile = file.files[0];
  const fileExtension = file.value.split(".");
  if ((file.value !== "") && (file_extension.includes(fileExtension[fileExtension.length - 1]))) {
    $imgData.src = URL.createObjectURL(thisFile);
  } else {
    $imgData.src = imgSrc;
  }
}


const pwView = () => {
  const $inline = document.querySelector(".view-eye");
  const $input = document.querySelector("#password");
  if ($input.type === "password") {

    $input.type = "text";
    $inline.classList.remove("fa-regular");
    $inline.classList.remove("fa-eye");
    $inline.classList.add("fa-solid");
    $inline.classList.add("fa-eye-slash");

  }else if ($input.type === "text"){

    $input.type = "password";
    $inline.classList.remove("fa-solid");
    $inline.classList.remove("fa-eye-slash");
    $inline.classList.add("fa-regular");
    $inline.classList.add("fa-eye");

  }
}

const accountSubmit = document.querySelector(".account-submit");
console.log("submit")
accountSubmit.addEventListener("click", () => {
  HTMLFormElement.submit();
})