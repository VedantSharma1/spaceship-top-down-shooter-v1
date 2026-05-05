// @ts-nocheck
class Meteor {
    constructor({x , y, radius, meteorType, sizeReductionPercentage, rotAngle, deletionReason}){
        this.x = x
        this.y = y
        this.radius = radius
        this.image = METEOR_SPRITES[meteorType]
        this.sizeReductionPercentage = sizeReductionPercentage
        this.rotAngle = rotAngle
        this.deletionReason = deletionReason
       
        //this.image.width *= this.imageScaleWidth
        //this.image.height *= this.imageScaleHeight
    }
    
    draw(){
        //scaling image according to radius, it is 2 big rn
        this.imageScaleWidth = (this.radius * 2)/this.image.width + 0.15 // adding some percentage beacuse the imagbecomes too small beacuse of the  empty spcae which goes into consideration for img widht/height
        this.imageScaleHeight = (this.radius * 2)/this.image.height + 0.15
        //interpolation radius value for smooth decarese in size

        //console.log(this.radius)
        context.save()
        context.translate(this.x, this.y)
        context.drawImage(this.image,
            - (this.image.width * this.imageScaleWidth)/2,
            - (this.image.height* this.imageScaleHeight)/2,
            this.image.width * this.imageScaleWidth,
            this.image.height * this.imageScaleHeight
        )
        if (Game.instance){
            if (Game.instance.debug){
            context.beginPath()
            context.strokeStyle = 'red'
            context.lineWidth = 2
            context.arc(0, 0, this.radius, 0, Math.PI * 2) // after rotationyou get the 0 , 0 position
            // context.fillStyle = this.color
            // context.fill()              
            context.stroke()
        }
        }
         

        context.restore()
    }

}