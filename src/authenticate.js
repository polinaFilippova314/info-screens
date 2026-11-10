import { keys } from "../config.js";

const route = {
    "/front-desk":"receptionist",
    "/lap-line-tracker":"observer",
    "/race-control":"safety",
}
export function authenticateEmployee(io){
     for(const [page,role] of Object.entries(route)){
        const np = io.of(page);
        const expecteKey = keys[role]
       
        np.use((socket,next)=>{
            if (socket.handshake.auth.key === expecteKey){
                next()
            }else{
                setTimeout(()=> next(new Error("the provided key is Invalid")),500)            
            }
        })
        np.on("connection",(socket)=>{
            console.log(`connected:${role}`)
        })
    }
}
