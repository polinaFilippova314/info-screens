import {randomUUID} from "node:crypto";
import { broadcastState, state } from "./state.js";
//  List of upcoming sessions
//  Add/remove sessions
//  Add/edit/remove drivers
//  export const state = {
// 	sessions: [], // upcoming sessions, in order. sessions[0] = next to brief
// 	race: null, // the race on the track, or the last race
// 	mode: "danger", // current flag
// };

export function raceSessionHandler(io){
    io.of("/front-desk").on("connection", (socket) => {
        broadcastState(io)
        socket.on("session:create",()=>{
            addNewSession();
            broadcastState(io);
        });
        socket.on("session:delete",(sessionid)=>{
            deleteSession(sessionid);
            broadcastState(io);
        });
        socket.on("add:driver",(sessionid, value)=>{
            addDriver(sessionid, value,(driver)=>{
                console.log(driver)
                if (driver){
                    console.log("load")
                    broadcastState(io);
                }
            })
        });
        socket.on("edit:driver", (sessionid, driverName, value)=>{
            editDriver(sessionid, driverName, value)
            broadcastState(io);
        });
        socket.on("remove:driver", (sessionid, driverName)=>{
            deleteDriver(sessionid, driverName)
            broadcastState(io);
        });
    });
}
export function addNewSession(){
    const session = {
        id: randomUUID(),
        drivers: [],
    };
    state.sessions.push(session)
}

export function deleteSession(sessionID){
    const index = state.sessions.findIndex((session)=> session.id === sessionID);
    if (index > -1){
        state.sessions.splice(index,1)
    }
}


function nextFreeCar(session){
    const used = new Set(session.drivers.map((d)=>d.car));
    for (let car= 1; car <= 8; car++){
        if (!used.has(car)) return car;
    }
    return null;
}

function isValidDriver(session, name){
    const taken = session.drivers.some(
        (d) => d.name.toLowerCase() === name.toLowerCase()
    );
    return !taken
}
function getSession(id){
    return state.sessions.find((s)=> s.id === id);
}
export function addDriver(sessionid, driverName){
    
    const session = getSession(sessionid);
    const car = nextFreeCar(session) 
    if (!car) return { error: "Session is full."};

    if (driverName === "") return { error: "Name can't be empty." };

    const validDriver = isValidDriver(session, driverName)
    if (!validDriver) return { error: "Driver is already exist in session."};
    
    const driver = { car: car, name: driverName};
    session.drivers.push(driver)
    return driver
}
export function editDriver(sessionid, driverName, value){
    
}
export function deleteDriver(sessionid, driverName){
    
}
