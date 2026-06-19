// Mảng lưu danh sách công việc
let tasks =[];

// Biến lưu user đang đăng nhập
let currentUser = null;

// Biến biết đang ở chế độ đăng nhập hay đăng ký
let isLoginMode = true;

// Biến đếm id cho mỗi công việc
let nextId = 1;

// Hàm thêm công việc
function addTask() {
    let input = document.getElementById('taskInput');
    let taskName = input.value.trim();

    if(taskName === ''){
        alert('Vui lòng nhập tên công việc!');
        return;
    }
    let newTask = {
        id: nextId,
        name: taskName,
        done: false

    };

    nextId = nextId + 1;
    tasks.push(newTask);
    input.value='';
    saveToStorage();
    renderList();

}


//Hàm hiển thị dánh sách ra màn hình
function renderList() {
  let ul=document.getElementById('taskList');
  ul.innerHTML='';
  

  // Cập nhật số liệu thống kê
  let total = tasks.length;
  let doneCount = 0;
  for (let i = 0; i < tasks.length; i++) {
    if (tasks[i].done === true) {
      doneCount = doneCount + 1;
    }
  }
  document.getElementById('statTotal').textContent = total;
  document.getElementById('statDone').textContent = doneCount;
  document.getElementById('statLeft').textContent = total - doneCount;


  // Lọc ds theo currentFilter
  let filteredTasks=[];
  for (let i=0; i<tasks.length; i++){
    if (currentFilter==='all'){
        filteredTasks.push(tasks[i]);
    } else if (currentFilter === 'pending' && tasks[i].done===false) {
        filteredTasks.push(tasks[i]);
    } else if (currentFilter === 'done'&& tasks[i].done===true){
        filteredTasks.push(tasks[i]);
    }
  }
  

    // Bảng công việc khi trông
  if (filteredTasks.length===0){
    ul.innerHTML='<li class="empty-message">Không có công việc nào</li>';
    return;
  }


  // Hiện thị ds đã lọc 
  for (let i=0; i<filteredTasks.length; i++){
    let task = filteredTasks[i];
    let li = document.createElement('li');

    if (task.done===true){
        li.className='done';
    }
    li.innerHTML = 
    '<input type="checkbox" onclick="toggleDone('+ task.id +')"' + (task.done ? 'checked': '') + '>'
    + task.name + ' <button onclick="deleteTask('+ task.id +')">Xóa</button>';
    ul.appendChild(li);
  }
}
// Hàm đánh dấu hoàn thành
function toggleDone(id){
  for (let i=0; i<tasks.length;i++){
    if (tasks[i].id===id){
        if (tasks[i].done===false){
            tasks[i].done=true;
        
        } else{
            tasks[i].done=false;
        }
    }
  }
  saveToStorage();
  renderList();
}
//Hàm xóa công việc
function deleteTask(id){
    tasks=tasks.filter(function(task){
        return task.id !==id;

    });
    saveToStorage();
    renderList();
}
// Biến lưu trạng thái lọc hiện tại
let currentFilter='all';


// Hàm lọc công việc
function filterTask(type){
    currentFilter = type;
    renderList();
}


//Hàm lưu dữ liệu vào Local Storage
function saveToStorage() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}


//Hàm đọc dữ liệu từ local Storage
function loadFromStorage(){
    let data =  localStorage.getItem('tasks');
    if (data !== null) {
        tasks = JSON.parse(data);
    }
}



// Hàm lưu dữ liệu vào Local Storage — theo từng user
function saveToStorage() {
    if (currentUser === null) return; // Chưa đăng nhập thì không lưu
    let key = 'tasks_' + currentUser;
    localStorage.setItem(key, JSON.stringify(tasks));
}

// Hàm đọc dữ liệu từ Local Storage — theo từng user
function loadFromStorage() {
    if (currentUser === null) {
        tasks = [];
        return;
    }
    let key = 'tasks_' + currentUser;
    let data = localStorage.getItem(key);
    if (data !== null) {
        tasks = JSON.parse(data);

        // Cập nhật nextId để tránh trùng id
        for (let i = 0; i < tasks.length; i++) {
            if (tasks[i].id >= nextId) {
                nextId = tasks[i].id + 1;
            }
        }
    } else {
        tasks = [];
    }
}







// Hàm chuyển đổi giữa Đăng nhập / Đăng ký
function toggleMode() {
  isLoginMode = !isLoginMode;

  if (isLoginMode === true) {
    document.getElementById('authBtn').textContent = 'Đăng nhập';
    document.getElementById('switchText').innerHTML = 
      'Chưa có tài khoản? <span onclick="toggleMode()">Đăng ký ngay</span>';
  } else {
    document.getElementById('authBtn').textContent = 'Đăng ký';
    document.getElementById('switchText').innerHTML = 
      'Đã có tài khoản? <span onclick="toggleMode()">Đăng nhập</span>';
  }
}

// Hàm xử lý đăng nhập hoặc đăng ký
function handleAuth() {
  let username = document.getElementById('userInput').value.trim();
  let password = document.getElementById('passInput').value.trim();

  if (username === '' || password === '') {
    alert('Vui lòng nhập đầy đủ thông tin!');
    return;
  }

  // Lấy danh sách user đã đăng ký từ Local Storage
  let users = localStorage.getItem('users');
  if (users === null) {
    users = {};
  } else {
    users = JSON.parse(users);
  }

  if (isLoginMode === true) {
    // Chế độ đăng nhập
    if (users[username] === undefined) {
      alert('Tài khoản không tồn tại!');
      return;
    }
    if (users[username] !== password) {
      alert('Sai mật khẩu!');
      return;
    }
    currentUser = username;
    loginSuccess();

  } else {
    // Chế độ đăng ký
    if (users[username] !== undefined) {
      alert('Tên đăng nhập đã tồn tại!');
      return;
    }
    users[username] = password;
    localStorage.setItem('users', JSON.stringify(users));
    alert('Đăng ký thành công! Mời đăng nhập.');
    toggleMode();
  }
}

// Hàm chạy khi đăng nhập thành công
function loginSuccess() {
  document.getElementById('loginBox').style.display = 'none';
  document.getElementById('mainApp').style.display = 'block';

  // Đọc danh sách công việc riêng của user này
  loadFromStorage();
  renderList();
}

// Hàm đăng xuất
function logout() {
  currentUser = null;
  tasks = [];
  document.getElementById('loginBox').style.display = 'block';
  document.getElementById('mainApp').style.display = 'none';
  document.getElementById('userInput').value = '';
  document.getElementById('passInput').value = '';
}