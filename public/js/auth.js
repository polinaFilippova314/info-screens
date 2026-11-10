function Authentication(endpoint,title, onSuccess){
    const diolog = document.createElement("dialog")
    const heading = document.createElement("h2")
    const form = document.createElement("form")
    const input = document.createElement("input")
    const button = document.createElement("button")
    const error = document.createElement("p")
    
    
    heading.textContent = title
    input.type = "password";
    input.autocomplete = "off";
    input.required = true
    button.type = "submit"
    button.textContent = "Authenticate";
  
    diolog.addEventListener("cancel", (e) => e.preventDefault());
    
    const storageName =  "key:" + endpoint
    function prossess(key){
        error.textContent = ""

        const socket = io("/"+endpoint,{auth: {key}})
        socket.on("connect",()=>{
            sessionStorage.setItem(storageName, key)
            diolog.close()
            diolog.remove()
            onSuccess(socket)
        })
       
        socket.on("connect_error",()=>{
            socket.disconnect()
            sessionStorage.removeItem(storageName)
            error.textContent = "Incorrect Access Key"
            input.value = ""
            if (!diolog.open) diolog.showModal()
            input.focus()
        })
        
       
    }
    form.addEventListener("submit", (e)=>{
        e.preventDefault();
        console.log(input.value)
        prossess(input.value)
    });

    form.append(input,button,error)
    diolog.append(heading, form)
    document.getElementById(endpoint).appendChild(diolog)
    
    const saved = sessionStorage.getItem(storageName)

    if(saved){
        prossess(saved)
    }else{
        diolog.showModal();
    }
   
}