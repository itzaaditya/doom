import axios from "axios"
import { useEffect, useState } from "react";

export function Landing() {
    const [videos, setVideos] = useState([]);
    useEffect(()=>{
        axios.get("http://localhost:3000/api/v1/videos")
        .then(response => {
            const data = response.data.videos;
            setVideos(data);
            console.log(data)
        })
    },[]) 

    return <div style={{display:"flex", padding:50}}>{
        videos.map(video => (
            <VideoCard
            key={video.id}
            thumbnailUrl={video.thumbnail}
            title={video.title}
            profilePicture={video.user.profilePicture}
            channelName={video.user.channelName}
            />
        ))
        } 
    </div>

}

interface IVideo{
    thumbnailUrl: string;
    title: string;
    profilePicture: string;
    channelName: string
}
function VideoCard({thumbnailUrl, title, profilePicture, channelName}: IVideo) {
    return <div style={{maxWidth:300, borderRadius:33, margin:20}}>
        <img src={thumbnailUrl} style={{display:"block", borderRadius:30}} />
        <div>
            {title}
        </div>
        <div>
            <img src={profilePicture} style={{width:30, borderRadius:"50%"}} />
            {channelName}
        </div>
    </div>
}
