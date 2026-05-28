function addTask() {
  let input = document.getElementById("taskInput");
  let task = input.value.trim();

  if (task) {
    let li = document.createElement("li");
    li.textContent = task;

    // Toggle completion on click
    li.onclick = function() {
      li.classList.toggle("completed");
    };

    // Remove button
    let removeBtn = document.createElement("button");
    removeBtn.textContent = "Remove";
    removeBtn.className = "remove-btn";
    removeBtn.onclick = function() {
      li.remove();
    };

    li.appendChild(removeBtn);
    document.getElementById("taskList").appendChild(li);
    input.value = "";
  }
}