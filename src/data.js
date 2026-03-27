/* ─── CHECKOUT OFFERS ───────────────────────────────────────────── */

export const CHECKOUT_OFFERS = [
  // Student
  { id:'STUDENT75',  category:'student', icon:'🎓', label:'Student Special',  desc:'Flat ₹75 off for students',              code:'STUDENT75',  discount:75,  type:'flat',    minAmount:200, validity:'Valid with student ID',                          color:'#a78bfa', gradient:'linear-gradient(135deg,#7c3aed,#a78bfa)', badge:'STUDENT'  },
  { id:'CAMPUSPASS', category:'student', icon:'📚', label:'Campus Pass',       desc:'20% off for college students',           code:'CAMPUSPASS', discount:20,  type:'percent', minAmount:300, maxDiscount:150, validity:'Valid with college ID card',       color:'#818cf8', gradient:'linear-gradient(135deg,#4f46e5,#818cf8)', badge:'STUDENT'  },
  { id:'EDUCINEMA',  category:'student', icon:'🎬', label:'EduCinema Offer',   desc:'₹100 off on IMAX / 4DX shows',          code:'EDUCINEMA',  discount:100, type:'flat',    minAmount:400, showTypes:['IMAX','4DX'], validity:'Only for IMAX & 4DX shows · Student ID required', color:'#c084fc', gradient:'linear-gradient(135deg,#7e22ce,#c084fc)', badge:'STUDENT'  },
  // Bank / Card
  { id:'HDFC150',    category:'card',    icon:'💳', label:'HDFC Bank Offer',   desc:'₹150 cashback on HDFC Credit/Debit',    code:'HDFC150',    discount:150, type:'cashback', minAmount:500, validity:'Valid on HDFC Credit & Debit Cards',              color:'#0ea5e9', gradient:'linear-gradient(135deg,#0369a1,#0ea5e9)', bank:'HDFC',  badge:'CASHBACK' },
  { id:'SBI10',      category:'card',    icon:'🏦', label:'SBI Card 10% Off',  desc:'10% instant discount with SBI Cards',   code:'SBI10',      discount:10,  type:'percent', minAmount:400, maxDiscount:200, validity:'Valid on SBI Credit Cards',        color:'#22d3ee', gradient:'linear-gradient(135deg,#0e7490,#22d3ee)', bank:'SBI',   badge:'INSTANT'  },
  { id:'ICICI200',   category:'card',    icon:'💰', label:'ICICI Cashback',    desc:'₹200 cashback on ICICI Credit Cards',   code:'ICICI200',   discount:200, type:'cashback', minAmount:700, validity:'Valid on ICICI Bank Credit Cards only',            color:'#f97316', gradient:'linear-gradient(135deg,#c2410c,#f97316)', bank:'ICICI', badge:'CASHBACK' },
  { id:'KOTAKEMI',   category:'card',    icon:'🎯', label:'Kotak Debit Offer', desc:'Flat ₹100 off with Kotak Debit Cards',  code:'KOTAKEMI',   discount:100, type:'flat',    minAmount:350, validity:'Valid on Kotak Mahindra Debit Cards',              color:'#ef4444', gradient:'linear-gradient(135deg,#b91c1c,#ef4444)', bank:'Kotak', badge:'INSTANT'  },
  { id:'PAYTM15',    category:'card',    icon:'📱', label:'Paytm Cashback',    desc:'15% cashback via Paytm Wallet / UPI',   code:'PAYTM15',    discount:15,  type:'percent', minAmount:400, maxDiscount:150, validity:'Max cashback ₹150 · Paytm UPI only', color:'#2563eb', gradient:'linear-gradient(135deg,#1d4ed8,#2563eb)', badge:'CASHBACK' },
  // General / Flash
  { id:'WEEKEND20',  category:'general', icon:'🎉', label:'Weekend Bonanza',   desc:'20% off on all weekend bookings',       code:'WEEKEND20',  discount:20,  type:'percent', minAmount:300, maxDiscount:200, validity:'Valid on Sat & Sun bookings',      color:'#f59e0b', gradient:'linear-gradient(135deg,#b45309,#f59e0b)', badge:'WEEKEND'  },
  { id:'FLASH50',    category:'general', icon:'⚡', label:'Flash Deal',        desc:'Flat ₹50 off — limited time only!',     code:'FLASH50',    discount:50,  type:'flat',    minAmount:150, validity:'Today only · While stocks last',                   color:'#10b981', gradient:'linear-gradient(135deg,#047857,#10b981)', badge:'HOT DEAL' },
];

/* ─── MOVIES ────────────────────────────────────────────────────── */
export const MOVIES = [
  { id:1,  title:"Kalki 2898 AD",   poster:"https://upload.wikimedia.org/wikipedia/en/4/4c/Kalki_2898_AD.jpg",                                     trailer:"https://www.youtube.com/embed/y1-w1kUGuz8?si=8z4OucAM8neTQ_JL",    rating:4.5, language:"Telugu",  genre:"Sci-Fi/Action",      duration:"180 mins", status:"now-showing",  description:"A modern-day avatar of Vishnu descends to save the world from evil forces in the year 2898 AD.",                    cast:["Prabhas","Deepika Padukone","Amitabh Bachchan"] },
  { id:2,  title:"Devara",          poster:"https://imgs.search.brave.com/yIa4F5iFtB8546Jufnqce5jqMLAoDypA8OlCIkI-qpU/rs:fit:500:0:1:0/g:ce/aHR0cHM6Ly9zdGF0/NC5ib2xseXdvb2Ro/dW5nYW1hLmluL3dw/LWNvbnRlbnQvdXBs/b2Fkcy8yMDI0LzA5/L0RldmFyYS1QYXJ0/LTEtMi0xLTMyMng0/MDIuanBn",                                     trailer:"https://www.youtube.com/embed/yEffTqkDBdY?si=WJUgxVh6rQdzK72E",    rating:4.2, language:"Telugu",  genre:"Action/Drama",       duration:"165 mins", status:"now-showing",  description:"A fearless warrior takes on a ruthless gang in coastal Andhra Pradesh.",                                              cast:["Jr NTR","Janhvi Kapoor","Saif Ali Khan"] },
  { id:3,  title:"Salaar",          poster:"https://imgs.search.brave.com/hoaypLREVdIoOo7hfk63fwRA9ZQgjg0IAN7TjG7sCWo/rs:fit:500:0:1:0/g:ce/aHR0cHM6Ly9zdGF0/NC5ib2xseXdvb2Ro/dW5nYW1hLmluL3dw/LWNvbnRlbnQvdXBs/b2Fkcy8yMDIzLzEx/L1NhbGFhci5qcGc",                 trailer:"https://www.youtube.com/embed/4GPvYMKtrtI?si=1rPJi-3fBYTqLm6w",    rating:4.4, language:"Hindi",   genre:"Action/Thriller",    duration:"175 mins", status:"now-showing",  description:"A gang leader keeps a promise made to his dying friend and takes on the mighty underworld.",                          cast:["Prabhas","Prithviraj Sukumaran","Shruti Haasan"] },
  { id:4,  title:"RRR",             poster:"https://upload.wikimedia.org/wikipedia/en/d/d7/RRR_Poster.jpg",                                        trailer:"https://www.youtube.com/embed/NgBoMJy386M?si=PBcRm1tzZQ1a46Eu",    rating:4.8, language:"Telugu",  genre:"Action/Drama",       duration:"187 mins", status:"now-showing",  description:"A fictional tale of two legendary revolutionaries and their journey in 1920s India.",                                  cast:["Ram Charan","Jr NTR","Alia Bhatt"] },
  { id:5,  title:"Pushpa 2",        poster:"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEeTIxDH5W_qo14Ya45CtopxaKWgdTPy8EcQ&s",                               trailer:"https://www.youtube.com/embed/g3JUbgOHgdw?si=9fmntyx2c_Zl-H05",    rating:4.3, language:"Telugu",  genre:"Action/Crime",       duration:"170 mins", status:"now-showing",  description:"Pushpa Raj faces new and bigger challenges in the red sandalwood smuggling empire.",                                  cast:["Allu Arjun","Rashmika Mandanna","Fahadh Faasil"] },
  { id:6,  title:"HanuMan",         poster:"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTK4MQhdo087kxyQ5_8iPTCsC0ezqKQCdD2pQ&s",                               trailer:"https://www.youtube.com/embed/Oqvly3MvlXA?si=ehe4c4oq1F_UHYp-",    rating:4.1, language:"Telugu",  genre:"Action/Fantasy",     duration:"158 mins", status:"now-showing",  description:"An ordinary man from a small village gets superpowers from Lord Hanuman.",                                            cast:["Teja Sajja","Amritha Aiyer","Varalaxmi Sarathkumar"] },
  { id:7,  title:"Adipurush",       poster:"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSnsNjV6pVfLHt7TCdwH8pBQiT-WwO-vu9qJg&s",                                  trailer:"https://www.youtube.com/embed/scNmYjoR-qM?si=UKzIVDlY9JO1DupB",    rating:3.8, language:"Hindi",   genre:"Mythological/Action",duration:"179 mins", status:"now-showing",  description:"A modern adaptation of the Hindu epic Ramayana depicting the triumph of good over evil.",                            cast:["Prabhas","Kriti Sanon","Saif Ali Khan"] },
  { id:8,  title:"Dasara",          poster:"https://cf-img-a-in.tosshub.com/sites/visualstory/stories/2023_04/story_29463/assets/2.jpeg?time=1680590468",                                trailer:"https://www.youtube.com/embed/BSPbF25_s8M?si=XkRppUm3U8xmbCJu",    rating:4.0, language:"Telugu",  genre:"Action/Drama",       duration:"156 mins", status:"now-showing",  description:"Set in the backdrop of Singareni coal mines — a periodic action drama.",                                              cast:["Nani","Keerthy Suresh","Dheekshith Shetty"] },
  { id:9,  title:"Jawan",           poster:"https://upload.wikimedia.org/wikipedia/en/3/39/Jawan_film_poster.jpg",                                 trailer:"https://www.youtube.com/embed/MWOlnZSnXJo?si=0QKw91vkD0hb5xII",    rating:4.6, language:"Hindi",   genre:"Action/Thriller",    duration:"169 mins", status:"now-showing",  description:"A man driven by a personal vendetta takes on a corrupt system to fulfill his mother's promise.",                     cast:["Shah Rukh Khan","Nayanthara","Vijay Sethupathi"] },
  { id:10, title:"Animal",          poster:"https://m.media-amazon.com/images/M/MV5BZThmNDg1NjUtNWJhMC00YjA3LWJiMjItNmM4ZDQ5ZGZiN2Y2XkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",                     trailer:"https://www.youtube.com/embed/8FkLRUJj-o0?si=M6srayPWDe-lhRTe",    rating:4.4, language:"Hindi",   genre:"Action/Crime",       duration:"201 mins", status:"now-showing",  description:"The complicated relationship between a father and son unfolds through violence and vengeance.",                       cast:["Ranbir Kapoor","Anil Kapoor","Rashmika Mandanna"] },
  { id:11, title:"Gadar 2",         poster:"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRQfM64PCwX5BV16nKBjZ6oFbgGLXV6nhXFxA&s",                                    trailer:"https://www.youtube.com/embed/mljj92tRwlk?si=FVbhZUm2ZX1tl1Q0",    rating:4.1, language:"Hindi",   genre:"Action/Drama",       duration:"170 mins", status:"now-showing",  description:"Tara Singh returns to Pakistan to bring his son back home during the 1971 Indo-Pak war.",                            cast:["Sunny Deol","Ameesha Patel","Utkarsh Sharma"] },
  { id:12, title:"Leo",             poster:"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT0dHxLyFCmuqtMxnGwPf0WNtJ2NQT5HavjUA&s",                 trailer:"https://www.youtube.com/embed/Po3jStA673E?si=gtr6BLtVkIell7or",    rating:4.5, language:"Tamil",   genre:"Action/Thriller",    duration:"164 mins", status:"now-showing",  description:"A cafe owner's peaceful life is disrupted when he confronts a gang of robbers.",                                      cast:["Vijay","Trisha","Sanjay Dutt"] },
  { id:13, title:"Jailer",          poster:"https://m.media-amazon.com/images/M/MV5BYTE4NjQ5NmYtNzMxYi00MTlmLWEwZWQtYjkyNTY0MDJmZWYyXkEyXkFqcGc@._V1_.jpg",                                trailer:"https://www.youtube.com/embed/Y5BeWdODPqo?si=4XjBAMM8dICewPwo",    rating:4.3, language:"Tamil",   genre:"Action/Comedy",      duration:"168 mins", status:"now-showing",  description:"A retired jailer goes on a manhunt to find his son's killers.",                                                       cast:["Rajinikanth","Mohanlal","Jackie Shroff"] },
  { id:14, title:"The Kerala Story",poster:"https://upload.wikimedia.org/wikipedia/en/d/d0/The_Kerala_Story_poster.jpg",                           trailer:"https://www.youtube.com/embed/3Jk3vquJDGs?si=yNTSz5ikQ3om8ohH",    rating:4.0, language:"Hindi",   genre:"Drama",              duration:"138 mins", status:"now-showing",  description:"A converted woman shares her story of survival and return to her roots.",                                             cast:["Adah Sharma","Yogita Bihani","Sonia Balani"] },
  { id:15, title:"OMG 2",           poster:"https://upload.wikimedia.org/wikipedia/en/thumb/5/56/OMG_2_%E2%80%93_Oh_My_God%21_2_poster.jpg/250px-OMG_2_%E2%80%93_Oh_My_God%21_2_poster.jpg",                                      trailer:"https://www.youtube.com/embed/Y6ZKXqM7HNQ?si=lTm6ZPITMC7_3Oed",    rating:4.2, language:"Hindi",   genre:"Comedy/Drama",       duration:"156 mins", status:"now-showing",  description:"A devotee of Lord Shiva seeks justice from the court for his son's rights.",                                          cast:["Akshay Kumar","Pankaj Tripathi","Yami Gautam"] },
  { id:16, title:"Rocky Aur Rani", poster:"https://upload.wikimedia.org/wikipedia/en/6/65/Rocky_Aur_Rani_Ki_Prem_Kahani.jpg",            trailer:"https://www.youtube.com/embed/6mdxy3zohEk?si=8p7kNORaRCvDhQOE",    rating:4.3, language:"Hindi",   genre:"Romance/Drama",      duration:"168 mins", status:"now-showing",  description:"A love story between two individuals from different cultural backgrounds.",                                           cast:["Ranveer Singh","Alia Bhatt","Dharmendra"] },
  { id:17, title:"Mission Impossible",poster:"https://upload.wikimedia.org/wikipedia/en/thumb/e/ed/Mission-_Impossible_%E2%80%93_Dead_Reckoning_Part_One_poster.jpg/250px-Mission-_Impossible_%E2%80%93_Dead_Reckoning_Part_One_poster.jpg", trailer:"https://www.youtube.com/embed/avz06PDqDbM", rating:4.7, language:"English", genre:"Action/Adventure",  duration:"163 mins", status:"now-showing", description:"Ethan Hunt and his IMF team embark on their most dangerous mission yet.", cast:["Tom Cruise","Hayley Atwell","Ving Rhames"] },
  { id:18, title:"Oppenheimer",     poster:"https://upload.wikimedia.org/wikipedia/en/4/4a/Oppenheimer_%28film%29.jpg",                            trailer:"https://www.youtube.com/embed/uYPbbksJxIg",    rating:4.8, language:"English", genre:"Biography/Drama",    duration:"180 mins", status:"now-showing",  description:"The story of J. Robert Oppenheimer and the creation of the atomic bomb.",                                             cast:["Cillian Murphy","Emily Blunt","Robert Downey Jr."] },
  { id:19, title:"Civil War", poster:"https://m.media-amazon.com/images/M/MV5BMjQ0MTgyNjAxMV5BMl5BanBnXkFtZTgwNjUzMDkyODE@._V1_FMjpg_UX1000_.jpg", trailer:"https://www.youtube.com/embed/dKrVegVI0Us?si=CdcaOLWSqFB_lu_G", rating:4.2, language:"English", genre:"Action/Dystopian", duration:"109 mins", status:"now-showing", description:"In a dystopian future America, a team of military-embedded journalists race against time to reach DC before rebel factions descend upon the White House.", cast:["Kirsten Dunst","Wagner Moura","Cailee Spaeny","Stephen McKinley Henderson","Nick Offerman"] },
  { id:20, title:"Dunki",           poster:"https://m.media-amazon.com/images/M/MV5BMThhZjM4M2UtYmE1NC00YTMzLTk3ZTAtNmQ1ZmI4YmRmZGE1XkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",                                      trailer:"https://www.youtube.com/embed/Zd69FfhBmSc?si=eVA_WdsZ5UUbHWwC",    rating:4.5, language:"Hindi",   genre:"Comedy/Drama",       duration:"161 mins", status:"coming-soon",  description:"A group of friends use an illegal immigration technique called 'Donkey Flight'.",                                     cast:["Shah Rukh Khan","Taapsee Pannu","Vicky Kaushal"] },
  { id:21, title:"Fighter",         poster:"https://upload.wikimedia.org/wikipedia/en/d/df/Fighter_film_teaser.jpg",                               trailer:"https://www.youtube.com/embed/6amIq_mP4xM?si=3dod_2nQm-VjPj08",    rating:4.6, language:"Hindi",   genre:"Action/Drama",       duration:"166 mins", status:"coming-soon",  description:"Top IAF aviators come together to form the Air Dragons unit.",                                                        cast:["Hrithik Roshan","Deepika Padukone","Anil Kapoor"] },
  { id:22, title:"Merry Christmas", poster:"https://m.media-amazon.com/images/M/MV5BOWYyMzdmYTEtMjMyNS00YzRhLTg3MjQtODlkNGQzNjYyODhjXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",                       trailer:"https://www.youtube.com/embed/EK4o81P5Lrc?si=cY36DbkPqv89Zwdf",    rating:4.2, language:"Hindi",   genre:"Thriller/Mystery",   duration:"144 mins", status:"coming-soon",  description:"Two strangers meet on Christmas Eve and their night takes a thrilling turn.",                                         cast:["Katrina Kaif","Vijay Sethupathi"] },
  { id:23, title:"Dune: Part Two",  poster:"https://m.media-amazon.com/images/M/MV5BNTc0YmQxMjEtODI5MC00NjFiLTlkMWUtOGQ5NjFmYWUyZGJhXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",                             trailer:"https://www.youtube.com/embed/Way9Dexny3w?si=1YGpnP3iB80RrYgp",    rating:4.9, language:"English", genre:"Sci-Fi/Adventure",   duration:"166 mins", status:"coming-soon",  description:"Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators.",                     cast:["Timothée Chalamet","Zendaya","Austin Butler"] },
  { id:24, title:"Kung Fu Panda 4", poster:"https://upload.wikimedia.org/wikipedia/en/7/7f/Kung_Fu_Panda_4_poster.jpg",                            trailer:"https://www.youtube.com/embed/_inKs4eeHiI?si=yosdHJFeUN2cqo9m",    rating:4.5, language:"English", genre:"Animation/Action",   duration:"94 mins",  status:"coming-soon",  description:"Po must train a new warrior to become the next Dragon Warrior.",                                                      cast:["Jack Black","Awkwafina","Viola Davis"] },
  { id:25, title:"Godzilla x Kong", poster:"https://play-lh.googleusercontent.com/a3yOEm1lYpHlFYfGAKV0E-RT90w9ibf6vyIF3Bs8K_IJV2BmYPaUortb6DWbG9ivBizHjbImXBvFFKnxbg",             trailer:"https://www.youtube.com/embed/odM92ap8_c0?si=0-SSPuyugEYGGNqX",    rating:4.3, language:"English", genre:"Action/Sci-Fi",      duration:"115 mins", status:"coming-soon",  description:"Two ancient titans team up to battle a colossal threat hidden deep within the Earth.",                               cast:["Rebecca Hall","Brian Tyree Henry","Dan Stevens"] },
  { id:26, title:"Bade Miyan",      poster:"https://m.media-amazon.com/images/M/MV5BMDE4Yzc3YTctODE5My00Mjg3LWI0ZDktZjM4MmVkMTQ3ZmNmXkEyXkFqcGc@._V1_.jpg",                     trailer:"https://www.youtube.com/embed/pZbJOW5CwQM?si=k7sXVUH1fIsHTYwK",    rating:4.1, language:"Hindi",   genre:"Action/Comedy",      duration:"160 mins", status:"coming-soon",  description:"Two soldiers with different styles must team up to find a stolen weapon.",                                            cast:["Akshay Kumar","Tiger Shroff","Prithviraj Sukumaran"] },
  { id:27, title:"Maidaan",         poster:"https://m.media-amazon.com/images/M/MV5BNmJhYjcxZDUtZTIyNS00MGUxLTllNzQtYWQyZTJjMzg2NzY2XkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",                                    trailer:"https://www.youtube.com/embed/kDzAKXNnAVA?si=f00R60reVoO8rsXC",    rating:4.4, language:"Hindi",   genre:"Biography/Sport",    duration:"181 mins", status:"coming-soon",  description:"The inspiring story of Indian football coach Syed Abdul Rahim.",                                                      cast:["Ajay Devgn","Priyamani","Gajraj Rao"] },
  { id:28, title:"Stree 2",         poster:"https://upload.wikimedia.org/wikipedia/en/thumb/a/a1/Stree_2.jpg/250px-Stree_2.jpg",                                    trailer:"https://www.youtube.com/embed/VlvOgk5BHS4?si=4ZycDi5jqMpBCGpj",    rating:4.7, language:"Hindi",   genre:"Horror/Comedy",      duration:"150 mins", status:"coming-soon",  description:"The legend of Stree continues in the town of Chanderi.",                                                              cast:["Rajkummar Rao","Shraddha Kapoor","Pankaj Tripathi"] },
  { id:29, title:"Hera Pheri 3",    poster:"https://m.media-amazon.com/images/M/MV5BMTliMjJlODMtN2I5Yi00OTBlLWFlMTctYWJmMWMzMjBmNGFhXkEyXkFqcGc@._V1_QL75_UY281_CR155,0,190,281_.jpg",                               trailer:"https://www.youtube.com/embed/k16RqhRSzFU?si=Ibe7VrYL-4ZCUOw5",    rating:4.8, language:"Hindi",   genre:"Comedy",             duration:"155 mins", status:"coming-soon",  description:"The iconic trio returns for another hilarious adventure.",                                                            cast:["Akshay Kumar","Sunil Shetty","Paresh Rawal"] },
  { id:30, title:"Singham Again",   poster:"https://m.media-amazon.com/images/M/MV5BMjQzZDExZDEtYjAxYy00ZGVhLWE4YWItNTVkZjA5ZjVjZWM3XkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",                              trailer:"https://www.youtube.com/embed/MD7v0-igVIM?si=Xou-ZcNxtba3Lqry",    rating:4.5, language:"Hindi",   genre:"Action/Drama",       duration:"150 mins", status:"coming-soon",  description:"Bajirao Singham returns to take on a new threat to the nation.",                                                      cast:["Ajay Devgn","Kareena Kapoor","Ranveer Singh"] },
];

/* ─── THEATERS (booking flow — 3 with show times) ───────────────── */
export const THEATERS = [
  // ==================== HYDERABAD THEATERS ====================
  { 
    id: 1, 
    name: "PVR Cinemas - Kompally",  
    location: "Kompally, Hyderabad",      
    city: "Hyderabad",
    distance: "2.5 km",  
    facilities: ["IMAX", "Dolby Atmos", "Food Court", "Parking"],        
    shows: [
      { time: "10:30 AM", price: 150, available: 35, type: "2D" },
      { time: "02:15 PM", price: 200, available: 12, type: "3D" },
      { time: "06:00 PM", price: 250, available: 8, type: "IMAX" },
      { time: "09:45 PM", price: 200, available: 24, type: "3D" }
    ] 
  },
  { 
    id: 2, 
    name: "INOX - Miyapur",          
    location: "Miyapur, Hyderabad",        
    city: "Hyderabad",
    distance: "5.8 km",  
    facilities: ["4DX", "Recliner", "Parking", "Cafe"],                   
    shows: [
      { time: "11:00 AM", price: 180, available: 42, type: "2D" },
      { time: "02:30 PM", price: 220, available: 18, type: "4DX" },
      { time: "06:15 PM", price: 280, available: 3, type: "4DX" },
      { time: "10:00 PM", price: 220, available: 31, type: "2D" }
    ] 
  },
  { 
    id: 3, 
    name: "Prasads IMAX",            
    location: "Necklace Road, Hyderabad",  
    city: "Hyderabad",
    distance: "12.3 km", 
    facilities: ["IMAX", "Premium Seating", "Cafe", "Lake View"],         
    shows: [
      { time: "10:00 AM", price: 200, available: 47, type: "IMAX" },
      { time: "01:45 PM", price: 250, available: 15, type: "IMAX" },
      { time: "05:30 PM", price: 300, available: 5, type: "IMAX" },
      { time: "09:15 PM", price: 250, available: 22, type: "IMAX" }
    ] 
  },
  { 
    id: 4, 
    name: "Cinepolis - Manjeera Mall",
    location: "Kukatpally, Hyderabad",     
    city: "Hyderabad",
    distance: "8.2 km",  
    facilities: ["Recliner", "Food Court", "Parking", "Premium Lounge"],  
    shows: [
      { time: "09:30 AM", price: 160, available: 52, type: "2D" },
      { time: "01:00 PM", price: 190, available: 38, type: "3D" },
      { time: "04:30 PM", price: 240, available: 15, type: "IMAX" },
      { time: "08:00 PM", price: 210, available: 28, type: "3D" }
    ] 
  },

  // ==================== BANGALORE THEATERS ====================
  { 
    id: 5, 
    name: "PVR Forum - Koramangala",
    location: "Koramangala, Bangalore",    
    city: "Bangalore",
    distance: "2.8 km",  
    facilities: ["IMAX", "4DX", "Food Court", "Parking", "VIP Lounge"],   
    shows: [
      { time: "09:00 AM", price: 180, available: 45, type: "2D" },
      { time: "12:30 PM", price: 220, available: 32, type: "3D" },
      { time: "04:00 PM", price: 280, available: 18, type: "IMAX" },
      { time: "07:30 PM", price: 300, available: 10, type: "IMAX" }
    ] 
  },
  { 
    id: 6, 
    name: "INOX - Garuda Mall",
    location: "MG Road, Bangalore",        
    city: "Bangalore",
    distance: "1.5 km",  
    facilities: ["Recliner", "Dolby Atmos", "Cafe", "Parking"],          
    shows: [
      { time: "10:30 AM", price: 170, available: 55, type: "2D" },
      { time: "02:00 PM", price: 200, available: 42, type: "3D" },
      { time: "05:30 PM", price: 250, available: 22, type: "4DX" },
      { time: "09:00 PM", price: 210, available: 35, type: "3D" }
    ] 
  },
  { 
    id: 7, 
    name: "Cinepolis - Orion Mall",
    location: "Rajajinagar, Bangalore",    
    city: "Bangalore",
    distance: "4.2 km",  
    facilities: ["IMAX", "Recliner", "Food Court", "Gaming Zone"],       
    shows: [
      { time: "09:45 AM", price: 190, available: 48, type: "2D" },
      { time: "01:15 PM", price: 230, available: 35, type: "3D" },
      { time: "04:45 PM", price: 290, available: 12, type: "IMAX" },
      { time: "08:15 PM", price: 260, available: 28, type: "3D" }
    ] 
  },

  // ==================== MUMBAI THEATERS ====================
  { 
    id: 8, 
    name: "PVR ICON - Lower Parel",
    location: "Lower Parel, Mumbai",       
    city: "Mumbai",
    distance: "3.2 km",  
    facilities: ["IMAX", "4DX", "Recliner", "Food Court", "VIP Lounge"], 
    shows: [
      { time: "09:30 AM", price: 200, available: 52, type: "2D" },
      { time: "01:00 PM", price: 250, available: 38, type: "3D" },
      { time: "04:30 PM", price: 350, available: 15, type: "IMAX" },
      { time: "08:00 PM", price: 320, available: 28, type: "4DX" }
    ] 
  },
  { 
    id: 9, 
    name: "Cinepolis - Andheri",
    location: "Andheri West, Mumbai",      
    city: "Mumbai",
    distance: "4.5 km",  
    facilities: ["Dolby Atmos", "Recliner", "Parking", "Cafe"],          
    shows: [
      { time: "10:00 AM", price: 180, available: 60, type: "2D" },
      { time: "01:30 PM", price: 220, available: 45, type: "3D" },
      { time: "05:00 PM", price: 270, available: 25, type: "4DX" },
      { time: "08:30 PM", price: 240, available: 38, type: "3D" }
    ] 
  },
  { 
    id: 10, 
    name: "INOX - Nariman Point",
    location: "Nariman Point, Mumbai",     
    city: "Mumbai",
    distance: "2.1 km",  
    facilities: ["IMAX", "Recliner", "Fine Dining", "Valet Parking"],    
    shows: [
      { time: "09:15 AM", price: 220, available: 42, type: "2D" },
      { time: "12:45 PM", price: 260, available: 28, type: "3D" },
      { time: "04:15 PM", price: 330, available: 18, type: "IMAX" },
      { time: "07:45 PM", price: 300, available: 22, type: "IMAX" }
    ] 
  },

  // ==================== CHENNAI THEATERS ====================
  { 
    id: 11, 
    name: "SPI Palazzo - Vadapalani",
    location: "Vadapalani, Chennai",       
    city: "Chennai",
    distance: "3.5 km",  
    facilities: ["IMAX", "4DX", "Recliner", "Food Court", "Gaming"],    
    shows: [
      { time: "09:30 AM", price: 170, available: 58, type: "2D" },
      { time: "01:00 PM", price: 200, available: 42, type: "3D" },
      { time: "04:30 PM", price: 270, available: 20, type: "IMAX" },
      { time: "08:00 PM", price: 240, available: 35, type: "3D" }
    ] 
  },
  { 
    id: 12, 
    name: "Mayajaal - ECR",
    location: "East Coast Road, Chennai",   
    city: "Chennai",
    distance: "8.2 km",  
    facilities: ["Multiplex", "Parking", "Food Court", "Gaming", "Bowling"],
    shows: [
      { time: "10:00 AM", price: 150, available: 85, type: "2D" },
      { time: "01:30 PM", price: 180, available: 72, type: "2D" },
      { time: "05:00 PM", price: 220, available: 48, type: "3D" },
      { time: "08:30 PM", price: 200, available: 55, type: "3D" }
    ] 
  },
  { 
    id: 13, 
    name: "AGS Cinemas - Royapettah",
    location: "Royapettah, Chennai",       
    city: "Chennai",
    distance: "2.8 km",  
    facilities: ["Dolby Atmos", "Recliner", "Cafe", "Parking"],          
    shows: [
      { time: "09:45 AM", price: 160, available: 48, type: "2D" },
      { time: "01:15 PM", price: 190, available: 35, type: "3D" },
      { time: "04:45 PM", price: 240, available: 22, type: "4DX" },
      { time: "08:15 PM", price: 210, available: 30, type: "3D" }
    ] 
  },

  // ==================== DELHI THEATERS ====================
  { 
    id: 14, 
    name: "PVR Priya - Vasant Vihar",
    location: "Vasant Vihar, New Delhi",   
    city: "Delhi",
    distance: "4.2 km",  
    facilities: ["IMAX", "Dolby Atmos", "Recliner", "Parking", "Cafe"],  
    shows: [
      { time: "09:45 AM", price: 190, available: 48, type: "2D" },
      { time: "01:15 PM", price: 230, available: 35, type: "3D" },
      { time: "04:45 PM", price: 290, available: 18, type: "IMAX" },
      { time: "08:15 PM", price: 270, available: 25, type: "IMAX" }
    ] 
  },
  { 
    id: 15, 
    name: "Cinepolis - Select Citywalk",
    location: "Saket, New Delhi",          
    city: "Delhi",
    distance: "5.5 km",  
    facilities: ["4DX", "Recliner", "Food Court", "VIP Lounge", "Parking"],
    shows: [
      { time: "10:15 AM", price: 200, available: 62, type: "2D" },
      { time: "01:45 PM", price: 240, available: 48, type: "3D" },
      { time: "05:15 PM", price: 300, available: 28, type: "4DX" },
      { time: "08:45 PM", price: 280, available: 38, type: "4DX" }
    ] 
  },
  { 
    id: 16, 
    name: "INOX - Nehru Place",
    location: "Nehru Place, New Delhi",    
    city: "Delhi",
    distance: "3.8 km",  
    facilities: ["IMAX", "Recliner", "Cafe", "Parking", "Food Court"],   
    shows: [
      { time: "09:30 AM", price: 180, available: 52, type: "2D" },
      { time: "01:00 PM", price: 220, available: 40, type: "3D" },
      { time: "04:30 PM", price: 280, available: 22, type: "IMAX" },
      { time: "08:00 PM", price: 250, available: 32, type: "3D" }
    ] 
  }
];

/* ─── ALL_THEATERS (directory page — with city and ratings) ───────────── */
export const ALL_THEATERS = [
  // Hyderabad Theaters
  { id: 1, name: "PVR Cinemas - Kompally", location: "Kompally, Hyderabad", city: "Hyderabad", distance: "2.5 km", facilities: ["IMAX", "Dolby Atmos", "Food Court", "Parking"], screens: 6, rating: 4.5, icon: "🎬" },
  { id: 2, name: "INOX - Miyapur", location: "Miyapur, Hyderabad", city: "Hyderabad", distance: "5.8 km", facilities: ["4DX", "Recliner", "Parking", "Cafe"], screens: 5, rating: 4.3, icon: "🎭" },
  { id: 3, name: "Prasads IMAX", location: "Necklace Road, Hyderabad", city: "Hyderabad", distance: "12.3 km", facilities: ["IMAX", "Premium Seating", "Cafe", "Lake View"], screens: 3, rating: 4.7, icon: "🎪" },
  { id: 4, name: "Cinepolis - Manjeera Mall", location: "Kukatpally, Hyderabad", city: "Hyderabad", distance: "8.2 km", facilities: ["Recliner", "Food Court", "Parking", "Premium Lounge"], screens: 7, rating: 4.4, icon: "🎥" },
  
  // Bangalore Theaters
  { id: 5, name: "PVR Forum - Koramangala", location: "Koramangala, Bangalore", city: "Bangalore", distance: "2.8 km", facilities: ["IMAX", "4DX", "Food Court", "Parking", "VIP Lounge"], screens: 8, rating: 4.6, icon: "🎬" },
  { id: 6, name: "INOX - Garuda Mall", location: "MG Road, Bangalore", city: "Bangalore", distance: "1.5 km", facilities: ["Recliner", "Dolby Atmos", "Cafe", "Parking"], screens: 6, rating: 4.4, icon: "🎭" },
  { id: 7, name: "Cinepolis - Orion Mall", location: "Rajajinagar, Bangalore", city: "Bangalore", distance: "4.2 km", facilities: ["IMAX", "Recliner", "Food Court", "Gaming Zone"], screens: 7, rating: 4.5, icon: "🎥" },
  
  // Mumbai Theaters
  { id: 8, name: "PVR ICON - Lower Parel", location: "Lower Parel, Mumbai", city: "Mumbai", distance: "3.2 km", facilities: ["IMAX", "4DX", "Recliner", "Food Court", "VIP Lounge"], screens: 9, rating: 4.8, icon: "🎬" },
  { id: 9, name: "Cinepolis - Andheri", location: "Andheri West, Mumbai", city: "Mumbai", distance: "4.5 km", facilities: ["Dolby Atmos", "Recliner", "Parking", "Cafe"], screens: 6, rating: 4.3, icon: "🎭" },
  { id: 10, name: "INOX - Nariman Point", location: "Nariman Point, Mumbai", city: "Mumbai", distance: "2.1 km", facilities: ["IMAX", "Recliner", "Fine Dining", "Valet Parking"], screens: 5, rating: 4.6, icon: "🎪" },
  
  // Chennai Theaters
  { id: 11, name: "SPI Palazzo - Vadapalani", location: "Vadapalani, Chennai", city: "Chennai", distance: "3.5 km", facilities: ["IMAX", "4DX", "Recliner", "Food Court", "Gaming"], screens: 7, rating: 4.5, icon: "🎬" },
  { id: 12, name: "Mayajaal - ECR", location: "East Coast Road, Chennai", city: "Chennai", distance: "8.2 km", facilities: ["Multiplex", "Parking", "Food Court", "Gaming", "Bowling"], screens: 12, rating: 4.2, icon: "🎥" },
  { id: 13, name: "AGS Cinemas - Royapettah", location: "Royapettah, Chennai", city: "Chennai", distance: "2.8 km", facilities: ["Dolby Atmos", "Recliner", "Cafe", "Parking"], screens: 5, rating: 4.4, icon: "🎭" },
  
  // Delhi Theaters
  { id: 14, name: "PVR Priya - Vasant Vihar", location: "Vasant Vihar, New Delhi", city: "Delhi", distance: "4.2 km", facilities: ["IMAX", "Dolby Atmos", "Recliner", "Parking", "Cafe"], screens: 6, rating: 4.6, icon: "🎬" },
  { id: 15, name: "Cinepolis - Select Citywalk", location: "Saket, New Delhi", city: "Delhi", distance: "5.5 km", facilities: ["4DX", "Recliner", "Food Court", "VIP Lounge", "Parking"], screens: 9, rating: 4.7, icon: "🎪" },
  { id: 16, name: "INOX - Nehru Place", location: "Nehru Place, New Delhi", city: "Delhi", distance: "3.8 km", facilities: ["IMAX", "Recliner", "Cafe", "Parking", "Food Court"], screens: 5, rating: 4.3, icon: "🎭" }
];

/* ─── OFFERS PAGE (8 offers for /offers route) ──────────────────── */
export const OFFERS_PAGE = [
  { id:1, title:"Weekend Bonanza",   desc:"Get 20% off on all weekend bookings",        code:"WEEKEND20", discount:"20%",  validity:"Valid till Feb 10, 2026",           min:300, icon:"🎉" },
  { id:2, title:"Bank Offer",        desc:"Use HDFC cards and get ₹100 cashback",       code:"HDFC100",   discount:"₹100", validity:"Valid on HDFC Credit/Debit Cards",   min:500, icon:"💳" },
  { id:3, title:"First Booking",     desc:"Get 30% off on your very first booking",     code:"FIRST30",   discount:"30%",  validity:"One time use only",                  min:250, icon:"🎁" },
  { id:4, title:"Student Special",   desc:"Students get flat ₹75 off on any show",     code:"STUDENT75", discount:"₹75",  validity:"Valid with student ID",              min:200, icon:"🎓" },
  { id:5, title:"Paytm Cashback",    desc:"Get 15% cashback on Paytm payments",         code:"PAYTM15",   discount:"15%",  validity:"Max cashback ₹150",                  min:400, icon:"💰" },
  { id:6, title:"Group Booking",     desc:"Book 4+ tickets and save 25%",               code:"GROUP25",   discount:"25%",  validity:"Valid on 4 or more tickets",         min:600, icon:"👥" },
  { id:7, title:"Early Bird",        desc:"Book morning shows and get ₹50 off",         code:"EARLY50",   discount:"₹50",  validity:"Valid for shows before 12 PM",        min:150, icon:"🌅" },
  { id:8, title:"Premium Plus",      desc:"Members get flat 40% off on IMAX shows",     code:"PREMIUM40", discount:"40%",  validity:"Premium members only",               min:500, icon:"⭐" },
];

/* ─── SEAT CONFIG ───────────────────────────────────────────────── */
export const SEAT_CFG = {
  A: { label:"Premium", mult:1.5, color:"#f59e0b" },
  B: { label:"Premium", mult:1.5, color:"#f59e0b" },
  C: { label:"Gold",    mult:1.2, color:"#a78bfa" },
  D: { label:"Gold",    mult:1.2, color:"#a78bfa" },
  E: { label:"Silver",  mult:1.0, color:"#60a5fa" },
};
