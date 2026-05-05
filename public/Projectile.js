// @ts-nocheck
class Projectile{
    constructor({x, y, radius, color, velocity}){
        this.x = x
        this.y = y
        this.radius = radius
        this.color = color
        this.velocity = velocity   
    }


    update(){
        this.x += this.velocity.x
        this.y += this.velocity.y
        this.draw()
    }


    draw(){  
        context.save()
        context.beginPath()
        context.arc(this.x, this.y, this.radius, 0, Math.PI * 2)
        context.fillStyle = this.color
        context.fill()
        context.restore()
        
    }

    
}