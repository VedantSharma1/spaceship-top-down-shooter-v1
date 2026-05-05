// @ts-nocheck
const canvas = document.querySelector('#canvas1');
const context = canvas.getContext('2d');

const socket = io()
const SHIP_SPRITES = {
  shipA: document.getElementById('shipA'),
  shipB: document.getElementById('shipB')
}

const METEOR_SPRITES = {
    meteor1: document.getElementById('meteor1'),
    meteor2: document.getElementById('meteor2')
}

const SHIELD_SPRITE = document.getElementById('shield')

const EXPLOSION_SPRITE = document.getElementById('explosions')

const sound_explosion1 = document.getElementById('explosion1')
const sound_explosion3 = document.getElementById('explosion3')
const sound_explosion5 = document.getElementById('explosion5')

const explosionSounds = [sound_explosion1,
    sound_explosion3,
    sound_explosion5
]

//16:9
const WORLD_WIDTH = 1920
const WORLD_HEIGHT = 1080
const viewport = { scale: 1, offsetX: 0, offsetY: 0 }

//const player = new Player(30,30,15,'white','shipA')
const frontEndPlayers = {}
const frontEndProjectiles = []
const frontEndMeteors = {}
const explosions = []

//const projectile =  new Projectile(50,50,10,'green',{x : 0, y: 0})

class Game {
    static instance // name could be anything instead of instance like myGame or newGame
    constructor(canvas){
        Game.instance = this
        this.canvas = canvas
        this.width = this.canvas.width
        this.height = this.canvas.height
        this.debug = false
        this.rotationAngle = 0

        this.keys = {
            w: {pressed: false}, a: {pressed: false} , s: {pressed: false}, d: {pressed: false}
        }

         this.mouse = {
            x: 0,
            y: 0
        }

        window.addEventListener('keyup', e =>{
            //debug if e is pressed
            // if (e.key === 'e'){
            //     this.debug = !this.debug
            // }
        })

        window.addEventListener('mousemove', e =>{
            this.mouse.x = e.offsetX
            this.mouse.y = e.offsetY
            //console.log('click pressed')
            
            //console.log(this.rotationAngle)
            const newValue = this.screenToWorld(e.offsetX, e.offsetY)
            this.mouse.x = newValue.x
            this.mouse.y = newValue.y
            
        })

        window.addEventListener('mousedown', e => {
            this.mouse.x = e.offsetX
            this.mouse.y = e.offsetY
            //this is calculate only when click is pressed
            
            //proejctile angle, do velocty calc on backend or there are are chances someone can change it from front
            // const angle = Math.atan2(
            //     this.mouse.y - frontEndPlayers[socket.id].y,
            //     this.mouse.x - frontEndPlayers[socket.id].x    
            // )
            // console.log(angle)
            const newValue= this.screenToWorld(e.offsetX, e.offsetY)
            this.mouse.x = newValue.x
            this.mouse.y = newValue.y
             
            const frontEndPlayer = frontEndPlayers[socket.id]
            if (!frontEndPlayer) return

            //only shoot when have energy
            if(frontEndPlayer.weaponEnergy > 0 && !frontEndPlayer.weaponCooldown){
                
                socket.emit('shoot', {
                x: frontEndPlayer.x,
                y: frontEndPlayer.y,
                rotationAngle: this.rotationAngle,
                weaponEnergy: frontEndPlayer.weaponEnergy
                })
            }
            
        })

        window.addEventListener('keydown', e => {
            if(!frontEndPlayers[socket.id]) return
            //console.log(frontEndPlayers[socket.id])
            switch(e.code){
                case 'KeyW':
                    this.keys.w.pressed = true
                                     
                    break
                case 'KeyA':
                    this.keys.a.pressed = true
                              
                    //console.log('a key pressed')
                    break
                case 'KeyS':
                    this.keys.s.pressed = true
                   
                    //console.log('key pressed')
                    break
                case 'KeyD':
                    this.keys.d.pressed = true
                    //console.log('key pressed')
                    break
            }
        })

        window.addEventListener('keyup', e => {
            switch(e.code){
                case 'KeyW':
                    this.keys.w.pressed = false
                    //console.log('key pressed')
                    break
                case 'KeyA':
                    this.keys.a.pressed = false
                    //console.log('key pressed')
                    break
                case 'KeyS':
                    this.keys.s.pressed = false
                    //console.log('key pressed')
                    break
                case 'KeyD':
                    this.keys.d.pressed = false
                    //console.log('key pressed')
                    break
            }
        })
        
    }
    //ne sposition after implementing vieport
    screenToWorld(screenX, screenY){
        //console.log('adwad')
        return {
            x: (screenX - viewport.offsetX) / viewport.scale,
            y: (screenY - viewport.offsetY) / viewport.scale
        }
    }

    
    
}



function resizeCanvas() {
    
    const dpr = window.devicePixelRatio || 1

    canvas.width = Math.floor(innerWidth * dpr)
    canvas.height = Math.floor(innerHeight * dpr)

    canvas.style.width = innerWidth + "px"
    canvas.style.height = innerHeight + "px"

    //context.setTransform(dpr,0,0,dpr,0,0)
    // Scale once for DPR so drawing coords stay in CSS pixels
    //context.scale(dpr, dpr)
    // Letterbox scale for fixed world viewport (1920x1080)
    viewport.scale = Math.min(innerWidth / WORLD_WIDTH, innerHeight / WORLD_HEIGHT)
    // Center the game area (black bars around)
    viewport.offsetX = (window.innerWidth - WORLD_WIDTH * viewport.scale) * 0.5
    viewport.offsetY = (window.innerHeight - WORLD_HEIGHT * viewport.scale) * 0.5
}

window.addEventListener('load', () => {
    document.querySelector('#finalScoreText').style.display = 'none'
    resizeCanvas(); // Set initial scale

    window.addEventListener('resize', resizeCanvas); // Listen for future changes

    const game = new Game(canvas)
    //game = newGame // globally initalize so we dont have to pass references everywhere
    // Start your Socket.io and Game Loop here


});

//socket.on('updatePlayers', ())

socket.on('updateProjectiles', (backEndProjectiles) => {
  for (const id in backEndProjectiles){
    const backEndProjectile = backEndProjectiles[id]

    if (!frontEndProjectiles[id]){
        frontEndProjectiles[id] = new Projectile({
        x: backEndProjectile.x,
        y: backEndProjectile.y,
        radius: backEndProjectile.radius,
        color: frontEndPlayers[backEndProjectile.playerId]?.color || 'white', // looks for the color of our backend player samse color projectiles
        velocity: backEndProjectile.velocity
        })
    }
    else{
      frontEndProjectiles[id].x += backEndProjectiles[id].velocity.x
      frontEndProjectiles[id].y += backEndProjectiles[id].velocity.y
    }
  }

  for(const frontEndProjectileId in frontEndProjectiles){
    if(!backEndProjectiles[frontEndProjectileId]){ // if not on backend delte from fontend
      delete frontEndProjectiles[frontEndProjectileId]
    }
  }
})

socket.on('updatePlayers', (backEndPlayers) => {
    for (const id in backEndPlayers){
        const backEndPlayer = backEndPlayers[id]
        //if backend player does not exsit on frontend,create a new player and store them
        if (!frontEndPlayers[id]){
            frontEndPlayers[id] = new Player({
                x: backEndPlayer.x,
                y: backEndPlayer.y,
                radius: backEndPlayer.radius,
                color: backEndPlayer.color,
                playerType: backEndPlayer.playerType,
                isLocal: socket.id === backEndPlayer.playerId,
                rotationAngle: backEndPlayer.rotationAngle,
                health : backEndPlayer.playerHealth,
                weaponEnergy: backEndPlayer.weaponEnergy,
                weaponCooldown : backEndPlayer.weaponCooldown,
                isInvincible : backEndPlayer.isInvincible,
                score : backEndPlayer.score,
                userName : backEndPlayer.userName
            })
            //add tot he leader board a new player
            document.querySelector('#playerLabels').innerHTML += `<div data-id="${id}" 
            data-score="${backEndPlayer.score}">${backEndPlayer.userName} : 
            ${backEndPlayer.score} </div>`
        }
        else{
            document.querySelector(`div[data-id="${id}"]`).innerHTML = `${backEndPlayer.userName}: ${backEndPlayer.score}`
            document.querySelector(`div[data-id="${id}"]`).setAttribute('data-score', backEndPlayer.score)

            //sorts the players dev
            const parentDiv = document.querySelector('#playerLabels')
            const childDivs = Array.from(parentDiv.querySelectorAll('div'))

            childDivs.sort((a, b) => {
                const scoreA = Number(a.getAttribute('data-score'))
                const scoreB = Number(b.getAttribute('data-score'))

                return scoreB - scoreA
            })

            //removes old elements
            childDivs.forEach(div =>{
                parentDiv.removeChild(div)
            })
            //adds sorted elements
            childDivs.forEach(div =>{
                parentDiv.appendChild(div)
            })

            if (id === socket.id){ //server recon for our player
                //player laready exists
                frontEndPlayers[id].x = backEndPlayer.x
                frontEndPlayers[id].y = backEndPlayer.y
                frontEndPlayers[id].rotationAngle = backEndPlayer.rotationAngle
                frontEndPlayers[id].health = backEndPlayer.playerHealth
                frontEndPlayers[id].weaponEnergy = backEndPlayer.weaponEnergy
                frontEndPlayers[id].weaponCooldown = backEndPlayer.weaponCooldown
                frontEndPlayers[id].isInvincible = backEndPlayer.isInvincible
                frontEndPlayers[id].score = backEndPlayer.score
                //console.log(frontEndPlayers[id].weaponCooldown);
                const lastBackEndInputIndex = playerInputs.findIndex(input => { //last event that the server processed
                    return backEndPlayer.sequenceNumber === input.sequenceNumber 
                })

                if( lastBackEndInputIndex > -1 ){
                    playerInputs.splice(0, lastBackEndInputIndex + 1)
                }

                playerInputs.forEach(input => {
                    frontEndPlayers[id].x += input.dx
                    frontEndPlayers[id].y += input.dy
                })
            } else {
                //for all the other players, there was a bug when u move ur player
                //other players were laso moving only on client screen, so we set their postion
                // frontEndPlayers[id].x = backEndPlayer.x
                // frontEndPlayers[id].y = backEndPlayer.y
                frontEndPlayers[id].health = backEndPlayer.playerHealth
                frontEndPlayers[id].isInvincible = backEndPlayer.isInvincible
                gsap.to(frontEndPlayers[id], {
                    x: backEndPlayer.x,
                    y: backEndPlayer.y,
                    rotationAngle: backEndPlayer.rotationAngle,
                    duration: 0.015,
                    ease: 'linear'
                })
            }
                
        }

        
    }
    
    for (const id in frontEndPlayers){
        if(!backEndPlayers[id]){
            //remove them from the playerLabel div also
            const divToDelete = document.querySelector(`div[data-id="${id}"]`)
            divToDelete.parentNode.removeChild(divToDelete)
            spawnExplosions(frontEndPlayers[id].x, frontEndPlayers[id].y, true)

            if (id === socket.id){
                const finalScore = frontEndPlayers[id].score ?? 0
                const finalScoreText = document.querySelector('#finalScoreText')
                finalScoreText.textContent = `Final Score: ${finalScore}`
                finalScoreText.style.display = 'block'
                
                document.querySelector('#usernameForm').style.display = 'block'
            }

            delete frontEndPlayers[id] //if not in backend delte fornt end player
        }
    }
    //console.log(players)
    
})

socket.on('updateMeteors', (backEndMeteors) =>{
    for(const id in backEndMeteors){
        const backEndMeteor = backEndMeteors[id]
        if(!frontEndMeteors[id]){
            frontEndMeteors[id] = new Meteor({
                x : backEndMeteor.x,
                y : backEndMeteor.y,
                radius : backEndMeteor.radius,
                meteorType : backEndMeteor.meteorType,
                sizeReductionPercentage : backEndMeteor.sizeReductionPercentage,
                rotAngle : backEndMeteor.rotAngle,
                deletionReason : backEndMeteor.deletionReason
            })
        }else{
            frontEndMeteors[id].x = backEndMeteor.x
            frontEndMeteors[id].y = backEndMeteor.y
            frontEndMeteors[id].deletionReason = backEndMeteor.deletionReason
            //frontEndMeteors[id].radius = backEndMeteor.radius
            //console.log(backEndMeteor.radius)
            gsap.to(frontEndMeteors[id], {
                    radius: backEndMeteor.radius,
                    duration: 0.4,
                    ease: 'linear'
            })


        }
    }

    // for(const id in frontEndMeteors){
        
    //     //console.log(reason)
    //     if(!backEndMeteors[id]){
            
    //         spawnExplosions(frontEndMeteors[id].x, frontEndMeteors[id].y)
    //         console.log(reason)
    //         delete frontEndMeteors[id]
    //     }
    // }
})

socket.on('meteorDestroyed', ({ id, x, y, reason }) => {
    if (reason === 'shot'){
        spawnExplosions(x, y, true)
    } else if (reason === 'player_collision'){
        spawnExplosions(x, y, true)
    } else if (reason === 'offscreen'){
        spawnExplosions(x, y, false)
    }

    //console.log(reason)

    delete frontEndMeteors[id]
})

//grab user name
document.querySelector('#usernameForm').addEventListener('submit',
    (event) =>{
        event.preventDefault()
        document.querySelector('#usernameForm').style.display = 'none'

        const username = document.querySelector('#usernameInput').value

        document.querySelector('#finalScoreText').style.display = 'none'
        //username = username.value.slice(0,20) // first 20 cahracs only
        socket.emit('initGame', username )
    }
)

function spawnExplosions(x, y, playSound){
    if (!playSound) return

    explosions.push(new Explosion ({x, y, image: EXPLOSION_SPRITE}))
    
    //play explosion sounds
    const sound = explosionSounds[Math.floor(Math.random() * 3)]
    if(sound){
        //console.log('wad')
        sound.currentTime = 0
        sound.volume = 0.1
        //console.log(sound.volume)
        sound.play().catch(() => {})
    }
    
    
}

let animationId

function animate() {
  animationId = requestAnimationFrame(animate)

  const dpr = window.devicePixelRatio || 1

  // clear full canvas in device pixels
  context.setTransform(1, 0, 0, 1, 0, 0)
  context.clearRect(0, 0, canvas.width, canvas.height)

    //console.log(canvas.width , canvas.height)


  // draw in CSS pixels + letterboxed world
  context.setTransform(dpr, 0, 0, dpr, 0, 0)
  context.translate(viewport.offsetX, viewport.offsetY)
  context.scale(viewport.scale, viewport.scale)

    // 1. Draw the "Playable Area" Background
    //context.fillStyle = '#111'; // Slightly lighter than the black bars
    //context.fillRect(0, 0, 2100, WORLD_HEIGHT);

    // 2. Draw the actual Border Line
    // context.strokeStyle = 'cyan'; // Or any color that fits your game theme
    // context.lineWidth = 5;
    // context.strokeRect(-150, 0, WORLD_WIDTH + 300, WORLD_HEIGHT);
    context.strokeStyle = 'black'; // Or any color that fits your game theme
    context.lineWidth = 3000;
    const line_width = context.lineWidth
    context.strokeRect(-150 - (line_width/2), - (line_width/2), WORLD_WIDTH + 300 + line_width, WORLD_HEIGHT + line_width);


  for (const id in frontEndPlayers) {
    const player = frontEndPlayers[id]
    if (!player) continue
    player.update()
    
  }

  

  for (const id in frontEndProjectiles) {
    frontEndProjectiles[id].draw()
  }

  for (const id in frontEndMeteors) {
    frontEndMeteors[id].draw()
  }

  for (let i = explosions.length - 1; i >= 0; i--) {
    explosions[i].update()
    if (explosions[i].done){
        explosions.splice(i, 1)
    }
  }  
}

animate()

const playerSpeed = 3

const playerInputs = []
let sequenceNumber = 0

setInterval(() => {
    // game instance was not getting initalized first , so return , execute after initialization
    if (!Game.instance || !frontEndPlayers[socket.id]) return; 
    
    if (Game.instance.keys.w.pressed){
        sequenceNumber++
        playerInputs.push({sequenceNumber, dx: 0,  dy: -playerSpeed}) // exact same thing as {sequenceNumber: sequenceNumber} proeperty name referencing the variable name,
        frontEndPlayers[socket.id].y -= playerSpeed
        socket.emit('keydown', { keycode: 'KeyW', sequenceNumber})
    }

    if (Game.instance.keys.a.pressed){
        sequenceNumber++
        playerInputs.push({sequenceNumber, dx: -playerSpeed,  dy: 0})
        frontEndPlayers[socket.id].x -= playerSpeed
        socket.emit('keydown', { keycode: 'KeyA', sequenceNumber})
    }

    if (Game.instance.keys.s.pressed){
        sequenceNumber++
        playerInputs.push({sequenceNumber, dx: 0,  dy: playerSpeed})
        frontEndPlayers[socket.id].y += playerSpeed
        socket.emit('keydown', { keycode: 'KeyS', sequenceNumber})
    }

    if (Game.instance.keys.d.pressed){
        sequenceNumber++
        playerInputs.push({sequenceNumber, dx: playerSpeed,  dy: 0})
        frontEndPlayers[socket.id].x += playerSpeed
        socket.emit('keydown', { keycode: 'KeyD', sequenceNumber})
    }
    //we moved it form mouse down beacuse when player aws moved
    //and mouse was not, player did not rotate
    if(frontEndPlayers[socket.id]){
        Game.instance.rotationAngle = Math.atan2(
            Game.instance.mouse.y - frontEndPlayers[socket.id].y,
            Game.instance.mouse.x - frontEndPlayers[socket.id].x    
        ) //+ Math.PI * 2s

        socket.emit('aim', {
        x: frontEndPlayers[socket.id].x,
        y: frontEndPlayers[socket.id].y,
        rotationAngle: Game.instance.rotationAngle
    })
    }

        

    
    //console.log('awd')

}, 15)



