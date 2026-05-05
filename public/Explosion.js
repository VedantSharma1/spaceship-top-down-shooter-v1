// @ts-nocheck
class Explosion{
    constructor({x, y, image}){
        this.x = x
        this.y = y
        this.image = image
        this.animationSpeed = 1
        this.spriteWidth = 300
        this.spriteHeight = 300
        this.frameX = 0
        this.frameY = Math.floor(Math.random() * 3)
        this.maxFrame = 22
        this.done = false
    }

    draw(){
        context.save()
        context.translate(this.x, this.y)
        context.drawImage(this.image,
            this.spriteWidth * this.frameX,
            this.spriteHeight * this.frameY,
            this.spriteWidth,
            this.spriteHeight,
            0 -  (this.spriteWidth * 0.5) / 2,
            0 - (this.spriteHeight * 0.5) / 2,
            this.spriteWidth * 0.5,
            this.spriteHeight * 0.5
        )
        context.restore()
    }

   

    update(){
        this.frameX++
        this.draw()
        if(this.frameX > this.maxFrame){
            //console.log('deleted')
            this.done = true
        }
    }
}