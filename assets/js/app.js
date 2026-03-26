const cl = console.log;

const PostForm = document.getElementById('PostForm')
const postcontainer = document.getElementById('postcontainer')
const titlecontrol = document.getElementById('title')
const bodycontrol = document.getElementById('body')
const userIdcontrol = document.getElementById('userId')
const updatepostbtn = document.getElementById('updatepostbtn')
const addpostbtn = document.getElementById('addpostbtn')
const spinner = document.getElementById('spinner')

function snackbar(msg, icon) {
    Swal.fire({
        title: msg,
        icon: icon,
        timer: 3000
    })
}


const BASE_URL = `https://b-20post-default-rtdb.firebaseio.com`
const POST_URL = `${BASE_URL}/posts.json`

function objToArr(obj) {
    for (const key in obj) {
        PostArr.push({ ...obj[key], id: key })
    }
}

function togglespinner(flag) {
    if (flag) {
        spinner.classList.remove('d-none')
    } else {
        spinner.classList.add('d-none')
    }

}

  let PostArr = []


function fetchpost(){
    togglespinner(true)
    fetch(POST_URL)
    .then(resp =>{
        return resp.json();
    })
    .then(data =>{
        objToArr(data)
        createpostcard(PostArr)
    })
    .catch(err =>{
        cl(err)
    })
    .finally(()=>{
        togglespinner()
    })
}

fetchpost()

function createpostcard(arr){
    let result = '';
    for(let i = arr.length-1; i >= 0; i--){
        result += ` <div class="col-md-4 mb-4" id="${arr[i].id}">
                                <div class="card h-100">
                                    <div class="card-header">
                                        <h3>${arr[i].title}</h3>
                                    </div>
                                    <div class="card-body">
                                        <p class="m-0">${arr[i].body}</p>
                                        <h5><strong>UserId:</strong> ${arr[i].userId}</h5>
                                    </div>
                                    <div class="card-footer d-flex justify-content-between">
                                        <button onclick="onEdit(this)" class="btn btn-outline-primary btn-sm">Edit</button>
                                        <button onclick="onRemove(this)" class="btn btn-outline-danger btn-sm">Remove</button>
                                    </div>
                                </div>
                            </div>`
    }
    postcontainer.innerHTML = result;

}

//create


function onpostsubmit(eve){
    eve.preventDefault()
    let post_obj = {
         title: titlecontrol.value,
        body: bodycontrol.value,
        userId: userIdcontrol.value
    }

    togglespinner(true)
    let configobj = {
        method : 'POST',
        body : JSON.stringify(post_obj),
        headers : {
            auth : "Token From LS",
            "Content-Type": "application/json"

        }
    }

    fetch(POST_URL,configobj)
    .then(resp =>{
            return resp.json()
    })
    .then(data =>{
        PostForm.reset()
        let col = document.createElement('div')
        col.className = 'col-md-4 mb-4'
        col.id = data.name
        col.innerHTML = `  <div class="card h-100">
                                    <div class="card-header">
                                        <h3>${post_obj.title}</h3>
                                    </div>
                                    <div class="card-body">
                                        <p class="m-0">${post_obj.body}</p>
                                        <h5><strong>UserId:</strong> ${post_obj.userId}</h5>
                                    </div>
                                    <div class="card-footer d-flex justify-content-between">
                                        <button onclick="onEdit(this)" class="btn btn-outline-primary btn-sm">Edit</button>
                                        <button onclick="onRemove(this)" class="btn btn-outline-danger btn-sm">Remove</button>
                                    </div>
                                </div>`
                                postcontainer.prepend(col)
                                snackbar(`The New post With Id ${data.name} Is Added Successfully !!`, 'success')
    })
    .catch(err =>{
        cl(err)
    })
    .finally(()=>{
        togglespinner()
    })
}


function onEdit(ele){
    let EDIT_ID = ele.closest('.col-md-4').id
    localStorage.setItem('EDIT_ID',EDIT_ID)
    let EDIT_URL = `${BASE_URL}/posts/${EDIT_ID}.json`

    togglespinner(true);
    let configobj = {
        method : "GET",
        body : null,
        headers : {
            auth : "Token From LS"
        }
    }
    fetch(EDIT_URL,configobj)
    .then(resp =>{
            return resp.json()
    })
    .then(data =>{
        titlecontrol.value = data.title
        bodycontrol.value = data.body
        userIdcontrol.value = data.userId

        updatepostbtn.classList.remove('d-none')
        addpostbtn.classList.add('d-none')

    })
    .catch(err =>{
        cl(err)
    })
    .finally(()=>{
        togglespinner()
    })
}

function onpostupdate(){
    let UPDATE_ID = localStorage.getItem('EDIT_ID')
    let UPDATED_URL = `${BASE_URL}/posts/${UPDATE_ID}.json`
    let UPDATED_OBJ = {
         title: titlecontrol.value,
        body: bodycontrol.value,
        userId: userIdcontrol.value
    }
    togglespinner(true)
    let configobj = {
        method : 'PATCH',
        body : JSON.stringify(UPDATED_OBJ),
        headers : {
            auth : " Token From Ls"
        }
    }
    fetch(UPDATED_URL,configobj)
    .then(resp =>{
        return resp.json()
    })
    .then(data =>{
        PostForm.reset()
        let col = document.getElementById(UPDATE_ID)
        col.querySelector('.card-header h3').innerText = data.title
        col.querySelector('.card-body p').innerText = data.body
        col.querySelector('.card-body h5').innerHTML = `<strong>UserId:</strong> ${data.userId}`

        updatepostbtn.classList.add('d-none')
        addpostbtn.classList.remove('d-none')
        snackbar(`The New post with id ${UPDATE_ID} is Updated Successfully !!! `, 'success')
    })
    .catch(err =>{
        cl(err)
    })
    .finally(()=>{
        togglespinner()
    })

}


function onRemove(ele){
    let REMOVE_ID = ele.closest('.col-md-4').id

     Swal.fire({
        title: "Are You Sure Do You Want To Delete This?",
        showCancelButton: true,
        confirmButtonText: "remove",
    }).then((result) => {
        if (result.isConfirmed) {

           let REMOVE_URL =`${BASE_URL}/posts/${REMOVE_ID}.json`
           
           togglespinner(true)
           let configobj = {
            method :"DELETE",
            body : null,
            headers : {
                auth : "Token From LS"
            }
           }
           fetch(REMOVE_URL,configobj)
           .then(resp =>{
            return resp.json()
           })
           .then(data =>{
            ele.closest('.col-md-4').remove()
            snackbar(`The Post With id ${REMOVE_ID} is Removed Successfully !!!`, 'success')
           })
           .catch(err =>{
            cl(err)
           })
           .finally(()=>{
            togglespinner()
           })
        }
    });
}
PostForm.addEventListener('submit',onpostsubmit)
updatepostbtn.addEventListener('click',onpostupdate)



