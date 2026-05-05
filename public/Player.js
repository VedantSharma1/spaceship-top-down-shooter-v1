// @ts-nocheck
class Player{
    constructor({x, y, radius, color, playerType, isLocal = false, rotationAngle, health,
        weaponEnergy, weaponCooldown, isInvincible, score, userName}){
        this.x = x
        this.y = y
        this.radius = radius
        this.color = color
        this.image = SHIP_SPRITES[playerType]
        this.isLocal = isLocal
        this.rotationAngle = rotationAngle
        
        this.health = health
        this.weaponEnergy = weaponEnergy
        this.weaponCooldown = weaponCooldown
        this.isInvincible = isInvincible
        this.userName = userName
        this.shieldImage = SHIELD_SPRITE
        //const maxHealth = 100
    }

    draw(){
        //console.log(this.weaponEnergy)
        if(this.isLocal){
            
            for(let i =0 ;  i < this.health ; i++){
                if(this.health >=30){
                    context.fillStyle = 'green'
                }
                else{
                    context.fillStyle = 'red'
                }
                context.fillRect(-100 + 2 * i, 50, 2, 30)

            }

            //shooting energy
            for(let i =0 ;  i < this.weaponEnergy ; i++){
                
                if(this.weaponEnergy >= 40){
                    context.fillStyle = 'white'
                }
                else{
                    context.fillStyle = 'orange'
                }
                context.fillRect(-100 + 2 * i, 100, 2, 30)

            }

            context.save()
            context.translate(this.x, this.y)
           
            context.font = '20px sans-serif'
            context.fillStyle = 'white'
            context.textAlign = 'center'
            context.fillText(this.userName, 0, 0 - this.radius - 10)
            
            context.beginPath()
            context.strokeStyle = this.color
            context.lineWidth = 2
            context.arc(0, 0, this.radius, 0, Math.PI * 2) // after rotationyou get the 0 , 0 position
            // context.fillStyle = this.color
            // context.fill()              
            context.stroke()

            if (Game.instance){
                if(Game.instance.debug){
                    //you habe to draw the line before the rotation
                    context.beginPath()
                    context.strokeStyle = 'red'; 
                    context.lineWidth = 1; // You can also change thickness
                    context.moveTo(0, 0)
                    context.lineTo(Game.instance.mouse.x - this.x, Game.instance.mouse.y - this.y)
                    context.stroke()
                }             

            }

            //inner glow circle
            context.beginPath()
            context.shadowColor = this.color
            context.shadowBlur = 20
            context.arc(0, 0, 0, 0, Math.PI * 2)
            context.fillStyle = this.color
            context.fill()
            context.stroke()
        
            context.rotate(this.rotationAngle + ( Math.PI / 2 )) //

            if(this.isInvincible){
                context.drawImage(this.shieldImage,- ((this.shieldImage.width * 0.5) / 2) ,
            - ((this.shieldImage.height * 0.6) / 2), this.shieldImage.width * 0.5,  this.shieldImage.height * 0.5)
                
            }

            context.drawImage(this.image,- ((this.image.width * 0.5) / 2) ,
            - ((this.image.height * 0.6) / 2), this.image.width * 0.5,  this.image.height * 0.5)

            
            

            context.restore()

            //console.log(Game.instance.calcAim())
        }

        if(!this.isLocal){
            context.save();
            context.translate(this.x, this.y);
            //health bar
            
            for(let i =0 ;  i < this.health ; i++){
                
                if(this.health >=30){
                    context.fillStyle = 'green'
                }
                else{
                    context.fillStyle = 'red'
                }
                context.fillRect(-40 + 0.8 * i, 35, 2, 15)
            }
            
            //display username
            context.font = '20px sans-serif'
            context.fillStyle = 'white'
            context.textAlign = 'center'
            context.fillText(this.userName, 0, 0 - this.radius - 10)

            context.beginPath()
            context.strokeStyle = this.color
            context.lineWidth = 2
            context.arc(0, 0, this.radius, 0, Math.PI * 2) // after rotationyou get the 0 , 0 position
            // context.fillStyle = this.color
            // context.fill()
            context.stroke()

            //inner glow circle
            context.beginPath()
            context.shadowColor = this.color
            context.shadowBlur = 20
            context.arc(0, 0, 0, 0, Math.PI * 2)
            context.fillStyle = this.color
            context.fill()
            context.stroke()

            context.rotate(this.rotationAngle + ( Math.PI / 2 )) // beacuse canvas images have some

            if(this.isInvincible){
                context.drawImage(this.shieldImage,- ((this.shieldImage.width * 0.5) / 2) ,
            - ((this.shieldImage.height * 0.6) / 2), this.shieldImage.width * 0.5,  this.shieldImage.height * 0.5)
                
            }
            
            context.drawImage(this.image,- ((this.image.width * 0.5) / 2) ,
            - ((this.image.height * 0.6) / 2), this.image.width * 0.5,  this.image.height * 0.5)


            
            context.restore()

        }
    }

    update(){
       
        
        //const aim = Game.instance.calcAim(this, Game.instance.mouse) 
        //this.rotationAngle = Math.atan2(aim[3], aim[2]) + ( Math.PI / 2 )
        //update first draw later
        this.draw()
    }
   
}