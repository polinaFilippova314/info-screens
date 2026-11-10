
function renderSessions(sessions, socket) {
  const list = document.getElementById("session-list");
  list.replaceChildren();                       

  for (const session of sessions) {
    const item = document.createElement("div");

    const title = document.createElement("h2");
    title.textContent = `Session (${session.drivers.length}/8 drivers)`;

    const del = document.createElement("button");
    del.type = "button";
    del.textContent = "Delete session";
    del.onclick = (event) =>{
        event.preventDefault();
        deleteSession(socket, session.id);
    } 

    item.append(title, del);
    item.addEventListener("click",()=>{
        showDrivers(session, socket) 
    });

    list.append(item);
  }
}

function showDrivers(session, socket) {
  const dialog = document.createElement("dialog")

  const input = document.createElement("input")
  const addBtn = document.createElement("button")
  addBtn.textContent = "Add driver"
  addBtn.onclick = () => {
    socket.emit("add:driver", session.id, input.value.trim());
  }

  const list = document.createElement("div")
  
  function fillList(session){
    list.replaceChildren()
    for (const driver of session.drivers) {
        const row = document.createElement("p")
        row.textContent = `Car ${driver.car} - ${driver.name}`
        
        //edit
        const edit = document.createElement("button")
        edit.textContent = "Edit"
        edit.onclick = () =>{
            socket.emit("edit:driver", session.id, driver.name, input.value.trim());
        }

        //remove :>
        const remove = document.createElement("button")
        remove.textContent = "Delete"
        remove.onclick = () =>{
            socket.emit("remove:driver", session.id, driver.name);
        }

        row.append(edit, remove)
        list.append(row)
    }
  }
 
  fillList(session)

  const close = document.createElement("button")
  close.textContent = "Close"
  close.onclick = () => dialog.close()

  dialog.append(input, addBtn, list, close)
  document.body.appendChild(dialog)
  dialog.showModal()
}

function createNewSession(socket){
    socket.emit("session:create");
}
function deleteSession(socket, sessionID){
    socket.emit("session:delete",sessionID);
}