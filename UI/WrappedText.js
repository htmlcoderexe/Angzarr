const TEXT_ALIGN_CENTRE = 0;
const TEXT_ALIGN_LEFT = 1;
const TEXT_ALIGN_RIGHT = 2;
class WrappedText extends UIElement
{
    lines = [];
    lineformats = [];
    font ="bold 26px oxanium";
    linespace=1;
    lineheight=1;
    fill="#FFFFFF";
    stroke="#000000";
    align = TEXT_ALIGN_LEFT;
    #text ="";
    get text() {
        return this.#text;
    }
    set text(value) {
        this.setText(value);
    }
    static {
        UIElement.controlRegistry.text=this;
    }
    constructor(rekt,text="Lorem ipsum dolor sit on ur mums face lmao gottem",font=null) // default test string courtesy of xochi
    {
        super(rekt);
        if(font)
            this.font=font;
        this.setText(text);
    }
    setText(text)
    {
        this.lines=[];
        this.lineformats=[];
        this.#text = "";
        this.addText(text);
    }
    addText(text, newline = false)
    {
        if(newline)
        {
            this.#text+="\n";
        }
        this.#text+=text;
        // split into lines
        let lines = text.split("\n");
        // only the first line is affected by the newline param
        // so do it separately
        let first = lines.shift();
        this.addLine(first,newline);
        // in case there were multiple lines, add the rest always
        // with newline true
        if(lines.length>0)
        {
            lines.forEach((l)=>{
                this.addLine(l,true);
            });
        }
    }
    addLine(text, newline=false)
    {
        let currentline = "";
        let current_formats = [];
        let words = text.split(" ");
        if(!newline && this.lines.length>0)
        {
            currentline=this.lines.pop();
            current_formats = this.lineformats.pop();
        }
        words.forEach((word)=>{
            if(word.length==7 && word[0]=="^")
            {
                let [strw,strh] = window.gameManager.sizeText(currentline,this.font);
                current_formats.push([currentline.length,word.substring(1),strw]);
                return;
            }
            let attempt = currentline+word;
            let [strw,strh] = window.gameManager.sizeText(attempt,this.font);
            this.lineheight=strh;
            if(strw>this.w)
            {
                this.lines.push(currentline);
                this.lineformats.push(current_formats);
                currentline="";
                current_formats =[];
            }
            currentline+=word+" ";
            console.log(word,currentline);
        });
        this.lines.push(currentline);
        this.lineformats.push(current_formats);
        let x=this.originalHitbox.x;
        let y=this.originalHitbox.y;
        let h=this.lines.length*this.lineheight;
        let w=this.w;
        this.hitbox=new Rectangle(x,y,w,h);
        this.originalHitbox= new Rectangle(x,y,w,h);
///        this.originalHitbox.height = this.lines.length*this.lineheight;
    }
    drawControl(ctx)
    {
        ctx.font = this.font;
        ctx.fillStyle=this.fill;
        ctx.textBaseline="top";
        let multiplier = 0;
        switch(this.align)
        {
            case TEXT_ALIGN_CENTRE:
            {
                multiplier=1;
                ctx.textAlign="center";
                break;
            }
            case TEXT_ALIGN_LEFT:
            {
                multiplier =0;
                ctx.textAlign="left";
                break;
            }
            case TEXT_ALIGN_RIGHT:
            {
                multiplier = 2;
                ctx.textAlign="right";
                break;
            }
        }
        ctx.translate(this.w/2*multiplier,0);
        ctx.fillStyle=this.fill;
        let linesDrawn = 0;
        this.lines.forEach((l,i)=>{
            let charcount = 0;
            let offset = 0;
            let next_format = 0;
            let formats = this.lineformats[i];
            let nextstyle = this.fill;
            while(charcount<l.length)
            {
                let end = l.length;
                let endoffset = this.w;
                let startx = offset;
                if(formats.length>next_format)
                {
                    end = formats[next_format][0];
                    endoffset=formats[next_format][2];
                    nextstyle="#"+formats[next_format][1];
                }
                let l_sub = l.substring(charcount,end);
                
                ctx.lineWidth = 3;
                ctx.strokeStyle = "#000000";
                ctx.strokeText(l_sub,offset,0);
                ctx.fillText(l_sub,offset,0);
                charcount+=l_sub.length;
                offset = endoffset;
                ctx.fillStyle=nextstyle;
                next_format++;
            }
                ctx.translate(0,this.lineheight);
            linesDrawn=i+1;
        });
        ctx.translate(this.w/2*multiplier,-this.lineheight*linesDrawn);
    }
}