// @ts-nocheck

const port = process.env.PORT || 3000

const { log } = require('console');
const express = require('express')
const app = express()


const http = require('http') //http is ap rotocol responsible for send ing request around the net
const server = http.createServer(app)
const { Server } = require('socket.io');
const io = new Server(server, { pingInterval: 2000, pingTimeout: 5000})


app.use(express.static('public'))

app.get('/', (req, res) => {
  res.sendFile(__dirname + '/index.html')
})

const WORLD_WIDTH = 2070// because browser windows are not exactyle 16x9, will use higher width
const WORLD_HEIGHT = 1080
const WORLD_LEFT_BOUND = -150// beacuase x = 0 is for browser window is forward , game works properly on full size

const backEndPlayers = {}
const backEndProjectiles = {}
const backEndMeteors = {}

const MAX_METEOR_RADIUS = 55
const MIN_METEOR_RADIUS = 30
const MAX_METEOR_SPEED = 2.5
const MIN_METEOR_SPEED = 1
const PLAYER_RADIUS = 25
const PROJECTILE_RADIUS = 3.5
const PROJECTILE_SPEED = 10
let projectileId = 0
const playerSpeed = 3
let meteorId = 0
const player_max_health = 100
const playerWeaponEnergy= 100
const energy_reduction_per_shot = 10
//let weapon_cooldown
//const shootingEnergy_cooldown = 4
const projectile_hit_dmg = 25
const invincibility_time = 4 //4
const TARGET_METEOR_COUNT = 3 //3

io.on('connection', (socket) => {
  console.log('a user connected')
  
  io.emit('updatePlayers', backEndPlayers) // updatePLayers is totally arbitrary
  
  socket.on('shoot', ({x, y, rotationAngle, weaponEnergy}) => {
    const backendPlayer = backEndPlayers[socket.id]
    if (!backendPlayer) return
    if (backendPlayer.isInvincible) return
    if ( backendPlayer.weaponCooldown) return

    backendPlayer.weaponEnergy -= energy_reduction_per_shot
    if (backendPlayer.weaponEnergy < 0) {
      backendPlayer.weaponCooldown = true
      return
    }

    projectileId++

    x += PLAYER_RADIUS * Math.cos(rotationAngle)// the prohectiles hoot from the tip of the ship
    y += PLAYER_RADIUS * Math.sin(rotationAngle)//before they were shooting from center

    const velocity = {
      x: Math.cos(rotationAngle) * PROJECTILE_SPEED,
      y: Math.sin(rotationAngle) * PROJECTILE_SPEED
    }

    
    backEndProjectiles[projectileId] = {
      x,
      y,
      velocity,
      playerId: socket.id,
      radius: PROJECTILE_RADIUS,
      rotationAngle
    }
    //check weapon energy
    //console.log(backEndPlayers[socket.id].weaponEnergy)
    
     
    
    //console.log(backEndPlayers[socket.id].weaponEnergy)
  })

  socket.on('initGame', (usernameRaw) => {
    let username = typeof usernameRaw === 'string' ? usernameRaw : 'Player'

    username = username.trim()

    // collapse weird spacing
    username = username.replace(/\s+/g, ' ')

    // hard max length
    username = username.slice(0, 12)

    // fallback if empty
    if (!username) username = 'Player'

    backEndPlayers[socket.id] = {
      x: WORLD_LEFT_BOUND + PLAYER_RADIUS + Math.random() * (WORLD_WIDTH - WORLD_LEFT_BOUND - 2 * PLAYER_RADIUS),
      y: PLAYER_RADIUS + Math.random() * (WORLD_HEIGHT - 2 * PLAYER_RADIUS),
      // 200 * Math.random()
      //200 * Math.random()
      radius: PLAYER_RADIUS,
      color: `hsl(${360 * Math.random()}, 100%, 50%)`, // random color `hsl(${360 * Math.random()}, 100%, 50%)` hsl(1, 100%, 50%)
      playerType: Math.random() < 0.5 ? 'shipA' : 'shipB',
      playerId : socket.id, // checked for if player ios local or not on frontend
      rotationAngle: 0,
      playerHealth: player_max_health,
      lastHitTime : 0,
      weaponEnergy : playerWeaponEnergy,
      weaponCooldown : false,
      isInvincible : true,
      spawnTime : Date.now(),
      score : 0,
      userName: username
    }
  })

  socket.on('disconnect', (reason) => {
    console.log(reason)
    delete backEndPlayers[socket.id]
    io.emit('updatePlayers', backEndPlayers)

  })

  socket.on('aim', ({x , y , rotationAngle}) =>{

    if (!backEndPlayers[socket.id]) return
    backEndPlayers[socket.id].rotationAngle = rotationAngle
    
  })

  socket.on('keydown', ({keycode, sequenceNumber}) => {
    if(backEndPlayers[socket.id]){ // if backend p[layers exists]
      backEndPlayers[socket.id].sequenceNumber = sequenceNumber //tracks which sequence with each individual player , now will be used on front end

      switch(keycode){
        case 'KeyW':
            backEndPlayers[socket.id].y -= playerSpeed
            break
        case 'KeyA':
            backEndPlayers[socket.id].x -= playerSpeed
            break
        case 'KeyS':
            backEndPlayers[socket.id].y += playerSpeed
            break
        case 'KeyD':
            backEndPlayers[socket.id].x += playerSpeed
            break
      }

      const MIN_X = WORLD_LEFT_BOUND
      const MAX_X = WORLD_WIDTH
      const MIN_Y = 0
      const MAX_Y = WORLD_HEIGHT

      backEndPlayers[socket.id].x = Math.max(
        MIN_X + PLAYER_RADIUS,
        Math.min(MAX_X - PLAYER_RADIUS, backEndPlayers[socket.id].x)
      )

      backEndPlayers[socket.id].y = Math.max(
        MIN_Y + PLAYER_RADIUS,
        Math.min(MAX_Y - PLAYER_RADIUS, backEndPlayers[socket.id].y)
      )
    }
    
  })

})
 
//setInterval() is your metronome. It is a built-in JavaScript function that repeatedly calls a specific function or executes a code snippet with a fixed time delay between each call.
setInterval(() => {

  // PLayer weapon energy and health regenration
  for (const playerId in backEndPlayers){
    const backEndPlayer = backEndPlayers[playerId]
    if (!backEndPlayer) continue
    const now = Date.now()
    
    //become einvincible for starting 4-5 seconds,cant take damaage but also cant shoot

    if(Date.now() - backEndPlayer.spawnTime > (invincibility_time * 1000)){
      backEndPlayer.isInvincible = false
    }
    
    //weapon energy regenration
    if(backEndPlayer.weaponEnergy >= 40){
      backEndPlayer.weaponCooldown = false
    }

    if(backEndPlayer.weaponEnergy <= 100){
      backEndPlayer.weaponEnergy = Math.min(100, backEndPlayer.weaponEnergy + 0.2)
    }
    
    //heath regenration
    
    const timeSinceLastHit = now - (backEndPlayer.lastHitTime || 0);// gives default value 0, when last Time not avail
    

    if (backEndPlayer.playerHealth < player_max_health && timeSinceLastHit > 4000) {
        
        // Use a smaller increment! 
        // 0.3 per 15ms
        backEndPlayer.playerHealth = Math.min(player_max_health, backEndPlayer.playerHealth + 0.3);
        //if health becomes larger thatn max health when adding
    }

  }


  for (const id in backEndProjectiles){
    if (!backEndProjectiles[id]) continue;

    backEndProjectiles[id].x += backEndProjectiles[id].velocity.x
    backEndProjectiles[id].y += backEndProjectiles[id].velocity.y

    //not 3 seconds its is in pixels afer 3000px
    if (backEndProjectiles[id].x - PROJECTILE_RADIUS >= WORLD_WIDTH || 

      backEndProjectiles[id].x + PROJECTILE_RADIUS <= WORLD_LEFT_BOUND ||

      backEndProjectiles[id].y - PROJECTILE_RADIUS >= WORLD_HEIGHT || 

      backEndProjectiles[id].y + PROJECTILE_RADIUS <= 0){

      //console.log(backEndProjectiles[id].x , backEndProjectiles[id].y)
      delete backEndProjectiles[id]
      continue;
    }

    //collisoind detection, it will happen between all the projectiles and plaeyrs
    // if (!isInvincible){

    // }
    for (const playerId in backEndPlayers) {
      const backEndPlayer = backEndPlayers[playerId]
      if (!backEndPlayer) continue

      if(!backEndPlayer.isInvincible){

        const DISTANCE = Math.hypot(
        backEndProjectiles[id].x - backEndPlayer.x,
        backEndProjectiles[id].y - backEndPlayer.y
        )

        if ( DISTANCE < PROJECTILE_RADIUS + backEndPlayer.radius &&
          backEndProjectiles[id].playerId !== playerId) {
          //  backEndProjectiles[id].playerId !== playerId prevents self collision
          const shooterId = backEndProjectiles[id].playerId

          delete backEndProjectiles[id]
          backEndPlayers[playerId].playerHealth -= projectile_hit_dmg
          backEndPlayers[playerId].lastHitTime = Date.now()
          //console.log()
          
          if(backEndPlayers[playerId].playerHealth <= 0){
            if(backEndPlayers[shooterId]){
            //check the player who shot the projectile, if it exists or not
            //then increment score then delte projectile
            backEndPlayers[shooterId].score++
            }
            delete backEndPlayers[playerId]  
          }
          break
        }
      }
      
        
    }

    if (!backEndProjectiles[id]) continue; // check if bullet exist before collision check with metoer

    //collision between projectiles and meteors

    for(const meteorId in backEndMeteors){
      const backEndMeteor = backEndMeteors[meteorId]
      if(!backEndMeteor) continue

      const DISTANCE = Math.hypot(
        backEndProjectiles[id].x - backEndMeteor.x,
        backEndProjectiles[id].y - backEndMeteor.y
      )

      if ( DISTANCE < PROJECTILE_RADIUS + backEndMeteor.radius) {
        delete backEndProjectiles[id]
        backEndMeteor.radius -= Math.ceil(backEndMeteor.radius * (backEndMeteor.meteor_sizeReductionPercentage / 100))
        //console.log(backEndMeteor.radius)
        if(backEndMeteor.radius < 20){
          io.emit('meteorDestroyed', {
            id: meteorId,
            x: backEndMeteor.x,
            y: backEndMeteor.y,
            reason: 'shot' // or 'offscreen' / 'player_collision'
          })
          delete backEndMeteors[meteorId]
          
        }
        break
      }

    }

  }

  //METEORS logic
  for (const meteorId in backEndMeteors){
    
    const backEndMeteor = backEndMeteors[meteorId]
    //console.log(backEndMeteor.x , backEndMeteor.y)  
    if(!backEndMeteor) continue
    //movement
    backEndMeteor.x += backEndMeteor.velocity.x
    backEndMeteor.y += backEndMeteor.velocity.y

    //remove if off the world
    if(backEndMeteor.x + backEndMeteor.radius < WORLD_LEFT_BOUND ||
      backEndMeteor.x - backEndMeteor.radius > WORLD_WIDTH ||
      backEndMeteor.y + backEndMeteor.radius < 0 ||
      backEndMeteor.y - backEndMeteor.radius > WORLD_HEIGHT
    ){  
      //console.log('meteor delted')
      io.emit('meteorDestroyed', {
            id: meteorId,
            x: backEndMeteor.x,
            y: backEndMeteor.y,
            reason: 'offscreen' // or 'offscreen' / 'player_collision'
      })
      delete backEndMeteors[meteorId]
      continue
    }

    //collisoin between players and meteors
    for (const playerId in backEndPlayers){
      const backEndPlayer = backEndPlayers[playerId]
      if (!backEndPlayer) continue

      if(!backEndPlayer.isInvincible){

        const DISTANCE = Math.hypot(
        backEndPlayer.x - backEndMeteor.x,
        backEndPlayer.y - backEndMeteor.y
        )

        if(DISTANCE < backEndPlayer.radius + backEndMeteor.radius){

          //emit the reason why metor was destroyed
          io.emit('meteorDestroyed', {
            id: meteorId,
            x: backEndMeteor.x,
            y: backEndMeteor.y,
            reason: 'player_collision' // or 'offscreen' / 'player_collision'
          })
          delete backEndMeteors[meteorId]

          delete backEndPlayers[playerId]
          break
        }
      }
      

    }


  }

  //console.log(Object.keys(backEndPlayers).length)
  if (Object.keys(backEndPlayers).length > 0) { //spawn metore where the are players
    ensureMeteorCount()
  }

  //console.log(weapon_cooldown)

  io.emit('updateMeteors', backEndMeteors)
  io.emit('updateProjectiles', backEndProjectiles)
  io.emit('updatePlayers', backEndPlayers) //every 15 ms cliennt psoition goes to all the other clients

}, 15)

//spawnMeteor()

function ensureMeteorCount(){

  while(Object.keys(backEndMeteors).length < TARGET_METEOR_COUNT){
    
    spawnMeteor()
  }
}

//ensureMeteorCount()

function spawnMeteor(){
  meteorId++
  // const values need to be assigned at initalization , so use let
  let meteor_rotANgle
  //random int values between max and min
  const radius = Math.floor(Math.random() * (MAX_METEOR_RADIUS - MIN_METEOR_RADIUS + 1)) + MIN_METEOR_RADIUS
  const speed = Math.random() * (MAX_METEOR_SPEED - MIN_METEOR_SPEED) + MIN_METEOR_SPEED

  //spawnin on x or y  axis offscreen right now we will use standard 1600 X 900 screen size
  //in  actual browser game the height is less beacuse of the top browser bar and stuff , width is same
  //in my screen it is 927  but to be safe we will use 1080 val
  //x axis , left or right side of the screen
  
  let x,y,targetX,targetY;
  if(Math.random() < 0.5) {
    //along X AXIS
    if(Math.random() < 0.5){
    //left side of the screende
    x = - radius + WORLD_LEFT_BOUND 
    //random values on the range yaxis that is height minus the radius, 0 + radius (top) , heihgt - radius (bottom)
    y = (Math.floor(Math.random() * ( (WORLD_HEIGHT - radius) - (0 + radius) + 1)) + radius)

    //random points on the right side of the screen ta calc anngle and velocity
    targetX =  WORLD_WIDTH + radius
    targetY = (Math.floor(Math.random() * ( (WORLD_HEIGHT - radius) - (0 + radius) + 1)) + radius)
    meteor_rotANgle = Math.atan2(targetY - y, targetX - x)
    }
    else{
      //right side of the screen
      x = WORLD_WIDTH + radius
      //y 
      y = (Math.floor(Math.random() * ((WORLD_HEIGHT - radius) - (0 + radius) + 1)) + radius)
      targetX =  0 - radius
      targetY = (Math.floor(Math.random() * ( (WORLD_HEIGHT - radius) - (0 + radius) + 1)) + radius)
      meteor_rotANgle = Math.atan2(targetY - y, targetX - x)
    }
  }
  else{
    //y AXIS
    if(Math.random() < 0.5){
    
    x = (Math.floor(Math.random() * ( (WORLD_WIDTH - radius) - (0 + radius + WORLD_LEFT_BOUND) + 1)) + radius)
    
    y = -radius

    
    targetX =  (Math.floor(Math.random() * ( (WORLD_WIDTH - radius) - (0 + radius + WORLD_LEFT_BOUND) + 1)) + radius)
    targetY = WORLD_HEIGHT + radius
    meteor_rotANgle = Math.atan2(targetY - y, targetX - x)
    }
    else{
      
      x = (Math.floor(Math.random() * ( (WORLD_WIDTH - radius) - (0 + radius + WORLD_LEFT_BOUND) + 1)) + radius)

      y = WORLD_HEIGHT + radius
      targetX =  (Math.floor(Math.random() * ( (WORLD_WIDTH - radius) - (0 + radius + WORLD_LEFT_BOUND) + 1)) + radius)
      targetY = - radius
      meteor_rotANgle = Math.atan2(targetY - y, targetX - x)
    }
  }

  const velocity = {
    x: Math.cos(meteor_rotANgle) * speed,
    y: Math.sin(meteor_rotANgle) * speed
  }
  

  // backEndMeteors[meteorId] = {
  //   x, //: 500 * Math.random(),
  //   y, //: 250,
  //   radius,
  //   meteorType: Math.random() < 0.6 ? 'meteor1' : 'meteor2',
  //   velocity,//: {x: 0, y: 0},
  //   meteor_sizeReductionPercentage : 10,
  //   meteor_rotANgle
  // }

  backEndMeteors[meteorId] = {
    x,
    y,
    radius,
    meteorType: Math.random() < 0.6 ? 'meteor1' : 'meteor2',
    velocity,//: {x: 0, y: 0},
    meteor_sizeReductionPercentage : 10,
    meteor_rotANgle,
    deletionReason: null
  }
  //console.log(backEndMeteors[meteorId])
}



//setInterval(spawnMeteor, 1500)

server.listen(port, () => {
    //console.log(`app listening on port ${port}`)
})

