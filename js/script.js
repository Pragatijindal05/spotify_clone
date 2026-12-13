console.log("Hello Spotify");
let currentSong = new Audio();
let songs;
let currFolder;
function formatTime(seconds) {
    let min = Math.floor(seconds / 60);
    let sec = Math.floor(seconds % 60);

    return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

async function getSongs(folder) {
    let a = await fetch(`http://127.0.0.1:5500/${folder}/`);
    currFolder = folder;
    let response = await a.text();
    // console.log(response);
    let div = document.createElement("div");
    div.innerHTML = response;
    let as = div.getElementsByTagName("a");
    songs = [];
    for (let index = 0; index < as.length; index++) {
        const element = as[index];
        if (element.href.endsWith(".mp3")) {
            songs.push(element.href.split(`/${folder}/`)[1]);
        }
    }

    //show all the songs in the playlist
    let songUL = document.querySelector(".songList").getElementsByTagName("ul")[0];
    songUL.innerHTML = ""
    for (const song of songs) {
        songUL.innerHTML = songUL.innerHTML + `<li> 
        
                            <img src="img/music.svg" alt="">
                            <div class="info">
                                <div>${decodeURIComponent(song).split(" - ").slice(0, 2).join(" - ")}</div>
                            </div>
                            <div class="playNow">
                                <span>Play Now</span>
                                <img src="img/play.svg" alt="">
                            </div>
                            
                        
        </li>`;
    }
    // //play the first songs
    // var audio=new Audio(songs[0]);
    // // audio.play();

    // audio.addEventListener("loadeddata",()=>{
    //     let duration=audio.duration;
    //     console.log(audio.duration,audio.currentSrc,audio.currentTime);
    // });

    //Attach an event listener to each songs
    Array.from(document.querySelector(".songList").getElementsByTagName("li")).forEach((e, index) => {
        e.addEventListener("click", () => {
            playMusic(songs[index]);
        });
    });

    return songs;
}
const playMusic = (track, pause = false) => {
    console.log("Playing:", track);
    // let audio = new Audio("/songs/" + track)
    currentSong.src = `/${currFolder}/` + track;

    if (!pause) {
        currentSong.play();
        play.src = "img/pause.svg"
    }

    // audio.play()
    document.querySelector(".songInfo").innerHTML = decodeURIComponent(track)
        .replace(".mp3", "")
        .split(" - ")
        .slice(0, 2)
        .join(" - ");
    document.querySelector(".songTime").innerHTML = "00:00 /  00:00"
}

async function displayAlbum() {
    let a = await fetch(`http://127.0.0.1:5500/songs/`);
    let response = await a.text();

    let div = document.createElement("div");
    div.innerHTML = response;
    let anchors = div.getElementsByTagName("a");
    let cardContainer = document.querySelector(".cardContainer");

    let array = Array.from(anchors)
    for (let index = 0; index < array.length; index++) {
        const e = array[index];

        if (e.href.includes("/songs/")) {
            let folder = e.href.split("/").slice(-1);
            //get the metadata of the folder
            let a = await fetch(`http://127.0.0.1:5500/songs/${folder}/info.json`);
            let response = await a.json();
            console.log(response)
            cardContainer.innerHTML = cardContainer.innerHTML + `<div data-folder="${folder}"" class="card">
                        <div class="play">
                            <svg width="48" height="48" viewBox="0 0 48 48" fill="none"
                                xmlns="http://www.w3.org/2000/svg">
                                <circle cx="24" cy="24" r="24" fill="#1FDF64" />
                                <path
                                    d="M19 14.5L35 23.1C35.7 23.5 35.7 24.5 35 24.9L19 33.5C18.1 34 17 33.4 17 32.4V15.6C17 14.6 18.1 14 19 14.5Z"
                                    fill="black" />
                            </svg>
                        </div>
                        <img src="/songs/${folder}/cover.jpg" alt="Image">
                        <h2>${response.title}</h2>
                        <p>${response.description}</p>
                    </div>`
        }
    }
    // console.log(anchors);

    //load the playlist whenever card is clicked
    Array.from(document.getElementsByClassName("card")).forEach(e => {
        e.addEventListener("click", async item => {
            console.log(item, item.currentTarget.dataset)
            songs = await getSongs(`songs/${item.currentTarget.dataset.folder}`)
            if(songs.length>0)
            playMusic(songs[0]);
        })
    })

}
async function main() {

    //get the list of all the songs
    await getSongs("songs/cs");
    playMusic(songs[0], true);
    console.log(songs);

    //Display all the albums on the page
    displayAlbum();


    //Attach an event lister to play next and previous
    play.addEventListener("click", () => {
        if (currentSong.paused) {
            currentSong.play();
            play.src = "img/pause.svg"
        }
        else {
            currentSong.pause();
            play.src = "img/playBtn.svg";
        }
    });

    //Listen for time update event
    currentSong.addEventListener("timeupdate", () => {
        // console.log(currentSong.currentTime, currentSong.duration);
        document.querySelector(".songTime").innerHTML = `${formatTime(currentSong.currentTime)}/${formatTime(currentSong.duration)}`
        document.querySelector(".circle").style.left = (currentSong.currentTime / currentSong.duration) * 100 + "%";
    });

    //Add an event Listener to seek bar
    document.querySelector(".seekBar").addEventListener("click", e => {
        let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100;
        document.querySelector(".circle").style.left = percent + "%";
        currentSong.currentTime = ((currentSong.duration) * percent) / 100;
    })
    //Add an event listener for hamburger
    document.querySelector(".hamburger").addEventListener("click", () => {
        document.querySelector(".left").style.left = "0";
    })
    //Add an event listener for close button
    document.querySelector(".close").addEventListener("click", () => {
        document.querySelector(".left").style.left = "-100%";
    })
    //Add an event listener to previous and next
    previous.addEventListener("click", () => {
        // console.log("Previous clicked");
        let index = songs.indexOf(currentSong.src.split("/").slice(-1)[0]);
        if (index >= 1)
            playMusic(songs[index - 1]);
        // console.log(songs);
    })
    next.addEventListener("click", () => {
        // console.log("next clicked");

        let index = songs.indexOf(currentSong.src.split("/").slice(-1)[0]);
        if (index < songs.length - 1) {
            playMusic(songs[index + 1]);
        }
        // console.log(songs,songs.length);
    })

    //Add an event to volume
    document.querySelector(".range").getElementsByTagName("input")[0].addEventListener("change", (e) => {
        // console.log(e,e.target,e.target.value);
        currentSong.volume = parseInt(e.target.value) / 100;
    })

    //Add event listener to mute the track
    document.querySelector(".volume>img").addEventListener("click",e=>{
        console.log(e.target);
        if(e.target.src.includes("volume.svg")){
            e.target.src=e.target.src.replace("volume.svg","volumeCross.svg");
            currentSong.volume=0;
            document.querySelector(".range").getElementsByTagName("input")[0].value=0;
        }
        else{
            e.target.src=e.target.src.replace("volumeCross.svg","volume.svg");
            currentSong.volume=0.7;
            document.querySelector(".range").getElementsByTagName("input")[0].value=70;
        }
    })
}

main()