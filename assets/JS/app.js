let baseUrl = "https://jsonplaceholder.typicode.com";
const cl = console.log;

const todoForm = document.getElementById("todoForm");

const title = document.getElementById("title");
const userId = document.getElementById("userId");
const completed = document.getElementById("completed");
const addButton = document.getElementById("addButton");

const updateButton = document.getElementById("updateButton");
const todoContainer = document.getElementById("todoContainer");

const spinner = document.getElementById("spinner");

function snackbar(msg, icon) {
  swal.fire({
    title: msg,
    icon: icon,
    timer: 2000,
  });
}

function tooltip() {
  $(function () {
    $('[data-toggle="tooltip"]').tooltip();
  });
}

function getStatus(status) {
  if (status === true || status === "true") {
    return `<span class="badge bg-success">Completed</span>`;
  } else {
    return `<span class="badge bg-warning text-dark">Pending</span>`;
  }
}
let postUrl = `${baseUrl}/todos`;

function fetchData() {
  spinner.classList.remove("d-none");

  fetch(postUrl)
    .then((res) => {
      return res.json();
    })
    .then((data) => {
      creatCards(data);
      tooltip();
    })
    .catch((err) => {
      snackbar(err, "error");
    })
    .finally(() => {
      spinner.classList.add("d-none");
    });
}

fetchData();

function creatCards(arr) {
  let result = "";
  arr.forEach((ele) => {
    result += `
    <div class="col-md-3 mt-4" id="${ele.id}">
        <div class="card">
         <div class="card-header" data-toggle="tooltip" data-placement="top" title="${ele.title}">${ele.title}</div>
        <div class="card-body">
         <p>${ele.userId}</p>
          <h6>${getStatus(ele.completed)}</h6>
        </div>
        <div class="card-footer d-flex justify-content-between">

          <button class="btn border-warning" onclick="onEdit(this)"><i class="fa-solid text-warning fa-pen-to-square"></i></button>
          <button class="btn border-danger" onclick="onDelete(this)"><i class="fa-solid text-danger fa-trash"></i></button>

       </div>
     </div>
   </div>
    `;
  });

  todoContainer.innerHTML = result;
}

function submitEvent(eve) {
  eve.preventDefault();

  spinner.classList.remove("d-none");

  let newObj = {
    title: title.value,
    userId: userId.value,
    completed: completed.value,
  };

  fetch(postUrl, {
    method: "POST",
    body: JSON.stringify(newObj),
    headers: {
      "content-type": "application/json",
    },
  })
    .then((res) => {
      if (res.ok) {
        return res.json();
      } else {
        throw new Error("something wents wrong");
      }
    })
    .then((data) => {
      newObj.id = data.id;
      creatSingleCard(newObj);
      tooltip();
    })
    .catch((err) => {
      snackbar(err, "error");
    })
    .finally(() => {
      spinner.classList.add("d-none");
    });
}

function creatSingleCard(newObj) {
  let div = document.createElement("div");
  div.className = "col-md-3 mt-3";
  div.id = newObj.id;
  div.innerHTML = `
      <div class="card">
      <div class="card-header" data-toggle="tooltip" data-placement="top" title="${newObj.title}">${newObj.title}</div>
    <div class="card-body">
      <p>${getStatus(newObj.userId)}</p>
      <h6>${newObj.completed}</h6>
    </div>
    <div class="card-footer d-flex justify-content-between">

      <button class="btn border-warning" onclick="onEdit(this)"><i class="fa-solid text-warning fa-pen-to-square"></i></button>
      <button class="btn border-danger" onclick="onDelete(this)"><i class="fa-solid text-danger fa-trash"></i></button>

    </div>
  </div>
    `;

  todoContainer.prepend(div);

  todoForm.reset();

  snackbar(`New Todo Add with ID ${newObj.id} successfully`, "success");
}

function onEdit(ele) {
  let editId = ele.closest(".col-md-3").id;
  localStorage.setItem("editId", editId);
  let editUrl = `${postUrl}/${editId}`;

  fetch(editUrl, {
    method: "GET",
    headers: {
      contenttype: "application/json",
    },
    body: null,
  })
    .then((res) => {
      if (res.ok) {
        return res.json();
      }
    })
    .then((data) => {
      title.value = data.title;
      userId.value = data.userId;
      completed.value = data.completed;

      addButton.classList.add("d-none");
      updateButton.classList.remove("d-none");
    })
    .catch((err) => {
      snackbar(err, "error");
    })
    .finally(() => {
      spinner.classList.add("d-none");
    });
}

function updateCard() {
  let updateObj = {
    title: title.value,
    userId: userId.value,
    completed: completed.value,
  };

  let updateId = localStorage.getItem("editId");

  let updateUrl = `${postUrl}/${updateId}`;

  fetch(updateUrl, {
    method: "PATCH",
    headers: {
      contenttype: "application/json",
    },
    body: JSON.stringify(updateObj),
  })
    .then((res) => {
      if (res.ok) {
        return res.json();
      } else {
        throw new Error("something went wrong");
      }
    })
    .then((data) => {
      updateObj.id = data.id;
      updateCardOnUi(updateObj);
      snackbar("Todo Update successfully", "success");
      tooltip();
    })
    .catch((err) => {
      snackbar(err, "error");
    })
    .finally(() => {
      spinner.classList.add("d-none");
    });
}

function updateCardOnUi(updateObj) {
  let updateId = localStorage.getItem("editId");
  let div = document.getElementById(updateId);

  div.className = "col-md-3 mt-3";

  div.id = updateObj.id;
  div.innerHTML = `
      <div class="card">
      <div class="card-header" data-toggle="tooltip" data-placement="top" title="${updateObj.title}">${updateObj.title}</div>
    <div class="card-body">
      <p>${updateObj.userId}</p>
      <h6>${getStatus(updateObj.completed)}</h6>
    </div>
    <div class="card-footer d-flex justify-content-between">

      <button class="btn border-warning" onclick="onEdit(this)"><i class="fa-solid text-warning fa-pen-to-square"></i></button>
      <button class="btn border-danger" onclick="onDelete(this)"><i class="fa-solid text-danger fa-trash"></i></button>

    </div>
  </div>
    `;

  addButton.classList.remove("d-none");
  updateButton.classList.add("d-none");

  todoForm.reset();
}

function onDelete(ele) {
  Swal.fire({
    title: "Are you sure?",
    text: "You won't be able to revert this!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#47b3f1",
    cancelButtonColor: "rgb(242, 87, 87)",
    confirmButtonText: "Yes, delete it!",
  }).then((result) => {
    if (result.isConfirmed) {
      spinner.classList.remove("d-none");

      let deleteId = ele.closest(".col-md-3").id;

      let deleteUrl = `${postUrl}/${deleteId}`;

      fetch(deleteUrl, {
        method: "DELETE",
        headers: {
          "content-type": "application/json",
        },
      })
        .then((res) => {
          if (res.ok) {
            return res.json();
          } else {
            throw new Error("something went wrong");
          }
        })
        .then((data) => {
          document.getElementById(deleteId).remove();
          snackbar(`Todo delete with ID ${deleteId} Successfully`);
        })
        .catch((err) => {
          snackbar(err, "error");
        })
        .finally(() => {
          spinner.classList.add("d-none");
        });
    }
  });
}
todoForm.addEventListener("submit", submitEvent);

updateButton.addEventListener("click", updateCard);
