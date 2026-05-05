// @ts-nocheck
const canvas = document.querySelector('#canvas1');
const ctx = canvas.getContext('2d');

const socket = io()


class Asteroid{
    constructor(game){
        this.game = game
        this.x = 200
        this.y = 200
        this.originalRadius = 40
        this.radius = this.originalRadius
        this.isFree_asteroid = true
        //this.anglee
        this.image = Math.random() < 0.5 ? document.getElementById('asteroid1') : document.getElementById('asteroid2')
        this.asteroid_velocity = {x:0 , y:0}
        this.asteroid_speed = 2
        this.sizeReductionPercentage = 10
    }

    start(){

    }

    update(deltaTime){

        //projectile collision with asteroid
        this.game.projectilePool.forEach( projectile => {
           if(!projectile.isFree_projectile && this.game.checkCollision(this, projectile)){
                if (this.radius > 10){
                    projectile.reset()
                    gsap.to(this, {
                        radius: this.radius - Math.ceil((this.sizeReductionPercentage * this.radius)/100)
                    })
                    //this.radius -= Math.ceil((this.sizeReductionPercentage * this.radius)/100)
                }
                else{
                    
                }
            
           } 
        })
    }

    reset(){

    }

    hit(){

    }

    draw(context){
        
        context.drawImage(this.image,
            this.x - ((this.image.width * (this.radius / this.originalRadius)) / 2),
            this.y - ((this.image.height * (this.radius / this.originalRadius)) / 2),
            this.image.width * (this.radius / this.originalRadius),
            this.image.height * (this.radius / this.originalRadius)
        )
        //console.log(this.radius)

        if(this.game.debug){
            context.beginPath()
            context.strokeStyle = 'blue'; 
            context.lineWidth = 2;
            context.arc(this.x , this.y, this.radius, 0, Math.PI * 2)
            context.stroke()
        }
    }
    
}

class Projectile{
    constructor(game){
        this.game = game
        this.x
        this.y
        this.radius = 3
        this.isFree_projectile = true // 
        this.projectile_velocity = {x: 0, y: 0} // x = cos , y = sin
        this.projectile_speed = 5
        
    }

    start(x, y, velocityX, velocityY){
        this.isFree_projectile = false
        this.x = x
        this.y = y
        this.projectile_velocity.x = velocityX * this.projectile_speed
        this.projectile_velocity.y = velocityY * this.projectile_speed
    }

    update(deltaTime){
        if(!this.isFree_projectile){
            this.x += this.projectile_velocity.x  * deltaTime * 0.1
            this.y += this.projectile_velocity.y  * deltaTime * 0.1
        }
        //if out of bounds
        if (this.x < 0 || this.x > this.game.width ||
            this.y < 0 || this.y > this.game.height
        ){
            this.reset()
        }
    }

    reset(){
        this.isFree_projectile = true
    }

    draw(context){
        if(!this.isFree_projectile){
            context.save()
            context.beginPath()
            context.arc(this.x, this.y, this.radius, 0, Math.PI * 2)
            context.fillStyle = this.game.player.projectile_color
            context.fill()
            context.restore()
        }
    }

    
}

class Player{
    constructor(game){
        this.game = game
        this.x = 100
        this.y = 100
        this.radius = 15
        this.image = document.getElementById('player')
        this.angle = 0
        this.aim
        this.speed = 2 // 5 pixels per animation frame
        this.projectile_color = `hsl(${Math.random() * 360}, 100%, 50%)` //select random color not doing this in projectiel ebacuse it assign random color on each initialization
        
    }

    draw(context){
        context.save()
        context.translate(this.x, this.y)
        context.rotate(this.angle)
        context.drawImage(this.image, - ((this.image.width * 0.4) / 2) ,
        - ((this.image.height * 0.5) / 2), this.image.width * 0.4,  this.image.height * 0.4)

        if (this.game.debug){
            context.beginPath()
            context.strokeStyle = 'blue'; 
            context.lineWidth = 2;
            context.arc(0, 0, this.radius, 0, Math.PI * 2) // after rotationyou get the 0 , 0 position
            context.stroke()
        }
        context.restore()
    }

    update(deltaTime){

        //WASD pressed
        if(this.game.keys.w.pressed){
            this.y -= this.speed * deltaTime * 0.1
        }
        if(this.game.keys.s.pressed){
            this.y += this.speed * deltaTime * 0.1
        }
        if(this.game.keys.a.pressed){
            this.x -= this.speed * deltaTime * 0.1
        }
        if(this.game.keys.d.pressed){
            this.x += this.speed * deltaTime * 0.1
        }

        //aiming
        this.aim = this.game.calcAim(this, this.game.mouse)

        this.angle = Math.atan2(this.aim[3], this.aim[2]) + ( Math.PI / 2 )
    }

    shoot(){
        const projectile = this.game.getProjectile()
        //there is projectile free
        if(projectile){
            projectile.start(this.x + this.radius * this.aim[0], this.y + this.radius * this.aim[1],
                this.aim[0] , this.aim[1]
            )
            
        }
    }
}

class Game {
    constructor(canvas){
        this.canvas = canvas
        this.width = this.canvas.width
        this.height = this.canvas.height
        this.player = new Player(this)
        this.asteroid = new Asteroid(this)
        this.debug = true

        //projectiles
        this.projectilePool = []
        this.numberOfProjectiles = 7
        this.createProjectilePool()
       

        this.keys = {
            w: {pressed: false}, a: {pressed: false} , s: {pressed: false}, d: {pressed: false}
        }

        this.mouse = {
            x: 0,
            y: 0
        }

        window.addEventListener('keyup', e =>{
            //debug if e is pressed
            if (e.key === 'e'){
                this.debug = !this.debug
            }
        })

        window.addEventListener('mousemove', e =>{
            this.mouse.x = e.offsetX
            this.mouse.y = e.offsetY
        })

        window.addEventListener('mousedown', e => {
            this.mouse.x = e.offsetX
            this.mouse.y = e.offsetY
            //console.log('click pressed')
            this.player.shoot()
            
        })

        window.addEventListener('keydown', e => {
            switch(e.code){
                case 'KeyW':
                    this.keys.w.pressed = true
                    //console.log('w key pressed')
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

    

    render(context, deltaTime){
        
        this.player.update(deltaTime)
        this.player.draw(context)

        //this.asteroid.update(deltaTime)
        //this.asteroid.draw(context)

        if(this.debug){
            context.beginPath()
            context.strokeStyle = 'red'; 
            context.lineWidth = 1; // You can also change thickness
            context.moveTo(this.player.x, this.player.y)
            context.lineTo(this.mouse.x , this.mouse.y)
            context.stroke()
        }

        this.projectilePool.forEach(projectile => {
            projectile.update(deltaTime)
            projectile.draw(context)
            
        })


        
    }

    checkCollision(a, b){
        const dx = b.x - a.x
        const dy = b.y - a.y
        const distance = Math.hypot(dx, dy)
        const sumOfRadii = a.radius + b.radius

        if(distance < sumOfRadii){
            return true
        }
        
        return false
    }

    calcAim(a, b){
        const dx = b.x - a.x
        const dy = b.y - a.y
        const distance = Math.hypot(dx, dy)
        const aimX = dx / distance//const aimX = dx / distance * -1
        const aimY = dy / distance
        return[aimX, aimY, dx, dy]
    }

    createProjectilePool(){
        for (let i = 0; i < this.numberOfProjectiles; i++){
            this.projectilePool.push(new Projectile(this))
        }
    }

    getProjectile(){
        for (let i = 0; i < this.projectilePool.length; i++){
            if (this.projectilePool[i].isFree_projectile){
                return this.projectilePool[i]
            }
        }
    }
    
}


function resizeCanvas() {
    
    const dpr = window.devicePixelRatio || 1

    canvas.width = innerWidth * dpr
    canvas.height = innerHeight * dpr

    canvas.style.width = innerWidth + "px"
    canvas.style.height = innerHeight + "px"

    ctx.setTransform(dpr,0,0,dpr,0,0)
}


window.addEventListener('load', () => {
    resizeCanvas(); // Set initial scale

    window.addEventListener('resize', resizeCanvas); // Listen for future changes

    

    ctx.strokeStyle = 'white'
    ctx.fillStyle = 'white'
    ctx.lineWidth = 2
    ctx.font = '50px Helvetica'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    const game = new Game(canvas)
    game.render(ctx)
    
    let lastTime = 0
    function animate(timeStamp){
        const deltaTime = timeStamp - lastTime // 1000ms /60fps ~ 16.6
        lastTime = timeStamp
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        game.render(ctx, deltaTime) 
        window.requestAnimationFrame(animate)
    }

    requestAnimationFrame(animate)
    // Start your Socket.io and Game Loop here
    // const socket = io();
    // animate();
    const players = {}

    socket.on('updatePlayers', (backendPlayers) => {
        for (const id in backendPlayers){
            const backendPlayer = backendPlayers[id]

            //if backend player does not exsit on frontend
            if (!players[id]){
                players[id] = new Player()
            }
        }

        
    })

});