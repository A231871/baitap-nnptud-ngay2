// ----- Posts -----
async function LoadData() {
    let res = await fetch("http://localhost:3000/posts");
    let posts = await res.json();
    let body = document.getElementById("body_table");
    body.innerHTML = '';
    
    for (const post of posts) {
        // Kiểm tra trạng thái xoá mềm
        let isDeleted = post.isDeleted === true;
        
        // Nếu đã xoá -> Class gạch ngang, Nút Restore. 
        // Nếu chưa -> Không class, Nút Delete.
        let rowClass = isDeleted ? "class='deleted-row'" : "";
        let buttonHtml = '';

        if (isDeleted) {
            buttonHtml = `<input type="submit" value="Restore" onclick="Restore(${post.id})" style="color: green;"/>`;
        } else {
            buttonHtml = `<input type="submit" value="Delete" onclick="Delete(${post.id})" style="color: red;"/>`;
        }

        body.innerHTML += `<tr ${rowClass}>
            <td>${post.id}</td>
            <td>${post.title}</td>
            <td>${post.views}</td>
            <td>${buttonHtml}</td>
        </tr>`;
    }
}

async function Save() {
    let id = document.getElementById("id_txt").value;
    let title = document.getElementById("title_txt").value;
    let views = document.getElementById("view_txt").value;

    if (id === "") {
        // --- AUTO ID ---
        let resAll = await fetch("http://localhost:3000/posts");
        let posts = await resAll.json();
        let maxId = 0;
        for (const p of posts) {
            if (Number(p.id) > maxId) maxId = Number(p.id);
        }
        let newId = (maxId + 1).toString();

        await fetch('http://localhost:3000/posts', {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                id: newId,
                title: title,
                views: views,
                isDeleted: false // Mặc định chưa xoá
            })
        });
    } else {
        // --- UPDATE / INSERT WITH ID ---
        let check = await fetch('http://localhost:3000/posts/' + id);
        if (check.ok) {
            await fetch('http://localhost:3000/posts/' + id, {
                method: "PATCH", // Dùng PATCH để giữ nguyên isDeleted hiện tại
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title: title, views: views })
            });
        } else {
            await fetch('http://localhost:3000/posts', {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    id: id,
                    title: title,
                    views: views,
                    isDeleted: false
                })
            });
        }
    }
    // Reset form
    document.getElementById("id_txt").value = "";
    document.getElementById("title_txt").value = "";
    document.getElementById("view_txt").value = "";
    LoadData();
}

// Xoá mềm Post
async function Delete(id) {
    let res = await fetch("http://localhost:3000/posts/" + id, {
        method: 'PATCH',
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isDeleted: true })
    });
    if (res.ok) console.log("Post Soft Deleted");
    LoadData();
}

// Khôi phục Post
async function Restore(id) {
    let res = await fetch("http://localhost:3000/posts/" + id, {
        method: 'PATCH',
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isDeleted: false })
    });
    if (res.ok) console.log("Post Restored");
    LoadData();
}
// ----- Comments -----
async function LoadComments() {
    let res = await fetch("http://localhost:3000/comments");
    let comments = await res.json();
    let body = document.getElementById("body_table_comments");
    body.innerHTML = '';
    
    for (const c of comments) {
        let isDeleted = c.isDeleted === true;
        let rowClass = isDeleted ? "class='deleted-row'" : "";
        let buttonHtml = '';

        // Logic nút bấm tương tự Post
        if (isDeleted) {
            buttonHtml = `<input type="submit" value="Restore" onclick="RestoreComment(${c.id})" style="color: green;"/>`;
        } else {
            buttonHtml = `<input type="submit" value="Delete" onclick="DeleteComment(${c.id})" style="color: red;"/>`;
        }

        body.innerHTML += `<tr ${rowClass}>
            <td>${c.id}</td>
            <td>${c.text}</td>
            <td>${c.postId}</td>
            <td>${buttonHtml}</td>
        </tr>`;
    }
}

async function SaveComment() {
    let id = document.getElementById("c_id_txt").value;
    let text = document.getElementById("c_text_txt").value;
    let postId = document.getElementById("c_postid_txt").value;

    if (id === "") {
        // --- AUTO ID ---
        let resAll = await fetch("http://localhost:3000/comments");
        let cmts = await resAll.json();
        let maxId = 0;
        for (const c of cmts) {
            if (Number(c.id) > maxId) maxId = Number(c.id);
        }
        let newId = (maxId + 1).toString();

        await fetch('http://localhost:3000/comments', {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                id: newId,
                text: text,
                postId: postId,
                isDeleted: false
            })
        });
    } else {
        // --- UPDATE / INSERT ---
        let check = await fetch('http://localhost:3000/comments/' + id);
        if (check.ok) {
            await fetch('http://localhost:3000/comments/' + id, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ text: text, postId: postId })
            });
        } else {
            await fetch('http://localhost:3000/comments', {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    id: id,
                    text: text,
                    postId: postId,
                    isDeleted: false
                })
            });
        }
    }
    // Reset form
    document.getElementById("c_id_txt").value = "";
    document.getElementById("c_text_txt").value = "";
    document.getElementById("c_postid_txt").value = "";
    LoadComments();
}

// Xoá mềm Comment
async function DeleteComment(id) {
    let res = await fetch("http://localhost:3000/comments/" + id, {
        method: 'PATCH',
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isDeleted: true })
    });
    if (res.ok) console.log("Comment Soft Deleted");
    LoadComments();
}

// Khôi phục Comment
async function RestoreComment(id) {
    let res = await fetch("http://localhost:3000/comments/" + id, {
        method: 'PATCH',
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isDeleted: false })
    });
    if (res.ok) console.log("Comment Restored");
    LoadComments();
}

LoadData();
LoadComments();