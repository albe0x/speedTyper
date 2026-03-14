import { useEffect, useRef, useState } from "react";

function Card({entry}){
    return(
        <div key="{entry.userId + entry.timeStamp}" className="rounded-4xl bg-blue-900 border-blue-800 border-2 shadow-2xl p-5 text-white">
            <div className="grid grid-cols-2">
            <div>
                <p> user </p>
                <p> wpm </p>
                <p> ms </p>
                <p> data </p>
            </div>
            <div>
                <p className="font-bold"> {entry.userId} </p>
                <p> {entry.words_wpm.toFixed(2)} </p>
                <p> {entry.elapsedTime.toFixed(0)} </p>
                <p> {new Date(entry.timeStamp).toLocaleString('it-IT')} </p>
            </div>
            </div>
            <br/>
        </div>
    )
}

function Leaderboard(){
    const [data, setData] = useState(null)

    useEffect(() => {
    fetch("http://localhost:3000/")
      .then((response) => response.json())
      .then((data) => {
        setData(data);
      });
    
    }, [])

    return(
        <div className="grid grid-cols-3 gap-6 container mx-auto" >
        {
        data?.map((entry) => (<Card entry={entry}/>))
        }
        </div>
    )
    
}



export default Leaderboard;