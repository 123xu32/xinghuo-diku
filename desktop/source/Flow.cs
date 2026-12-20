using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Drawing.Text;
using System.Globalization;
using System.IO;
using System.Media;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Text;
using System.Web.Script.Serialization;
using System.Windows.Forms;
[assembly:AssemblyTitle("星火地窟 · 金灯迷城")]
[assembly:AssemblyProduct("星火地窟")]
[assembly:AssemblyVersion("8.0.10.3")]
[assembly:AssemblyFileVersion("8.0.10.3")]
class Vault : Form {
 static bool test,smoke; static string local;
 [STAThread] static int Main(string[] args){smoke=args.Length>0&&args[0]=="--smoke";test=smoke||args.Length>0&&args[0]=="--check";try{local=test?Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"Check"):Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"EmberVault8");Directory.CreateDirectory(local);Application.EnableVisualStyles();Application.SetCompatibleTextRenderingDefault(false);using(var app=new Vault()){if(test&&!smoke)app.Check();else Application.Run(app);}return 0;}catch(Exception e){if(test)File.WriteAllText(Path.Combine(local,"failure.txt"),e.ToString());else MessageBox.Show("游戏遇到问题。可使用随附的网页版继续游戏。\n"+e.Message,"星火地窟");return 1;}}
 AudioBus bus=new AudioBus(test&&!smoke);JS js=new JS();JavaScriptSerializer json=new JavaScriptSerializer();string saveFile=Path.Combine(local,"profile.json");
 Stopwatch clock=Stopwatch.StartNew();List<object> events=new List<object>();HashSet<Keys> pressed=new HashSet<Keys>();bool full=false;Rectangle before;FormWindowState was; bool active=true;
 Bitmap atlas=LoadAtlas();Bitmap bg=new Bitmap(1440,810,PixelFormat.Format32bppPArgb),buf=new Bitmap(1440,810,PixelFormat.Format32bppPArgb);string cursor="default",state="home";
 Dictionary<string,SolidBrush> brushes=new Dictionary<string,SolidBrush>();Dictionary<float,Font> fonts=new Dictionary<float,Font>();Dictionary<int,SoundPlayer> notes=new Dictionary<int,SoundPlayer>();
 readonly Controllers controllers=new Controllers();
 object ReadPad(){return controllers.Read();}
 Vault(){Text="星火地窟  ·  金灯迷城";BackColor=Color.FromArgb(2,6,17);Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);StartPosition=FormStartPosition.CenterScreen;DoubleBuffered=false;SetStyle(ControlStyles.AllPaintingInWmPaint|ControlStyles.UserPaint|ControlStyles.Opaque|ControlStyles.ResizeRedraw,true);KeyPreview=true;var area=Screen.PrimaryScreen.WorkingArea;int w=Math.Min(1344,Math.Min(area.Width*9/10,(area.Height-78)*16/9));ClientSize=new Size(w,w*9/16);MinimumSize=new Size(650,402);
 using(var reader=new StreamReader(Assembly.GetExecutingAssembly().GetManifestResourceStream("game"),Encoding.UTF8))js.Eval(reader.ReadToEnd());
 string prior=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"EmberVault7","profile.json");if(!File.Exists(prior))prior=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"EmberVault6","profile.json");if(!File.Exists(prior))prior=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"EmberVault5","profile.json");if(!File.Exists(prior))prior=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"EmberVault4","profile.json");if(!File.Exists(prior))prior=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"EmberVault3","profile.json");if(!File.Exists(prior))prior=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"EmberVault2","profile.json");string data=smoke?File.ReadAllText(Path.Combine(local,"saved.json")):File.Exists(saveFile)&&!test?File.ReadAllText(saveFile):!test&&File.Exists(prior)?File.ReadAllText(prior):"";string back;try{back=js.Invoke("nativeLoad",data);}catch{back=js.Invoke("nativeLoad","");}
 Draw(bg,back.Split('|'),0);SetupLoop();}
[DllImport("winmm.dll")] static extern uint timeBeginPeriod(uint ms);
 [DllImport("winmm.dll")] static extern uint timeEndPeriod(uint ms);
 [StructLayout(LayoutKind.Sequential)] struct NativeMsg {public IntPtr hwnd;public uint message;public IntPtr w,l;public uint stamp;public Point pt;public uint extra;}
 [DllImport("user32.dll")] static extern bool PeekMessage(out NativeMsg msg,IntPtr hWnd,uint min,uint max,uint remove);
 [DllImport("user32.dll")] static extern uint MsgWaitForMultipleObjectsEx(uint count,IntPtr handles,uint ms,uint mask,uint flags);
 const double cadence=1000.0/60;
 bool precision,inIdle,exiting;
 double deadline;
 void Resolution(bool needed){
  if(needed==precision)return;
  if(needed)precision=timeBeginPeriod(1)==0;
  else{timeEndPeriod(1);precision=false;}
 }
 bool Ready(){return smoke||(active&&WindowState!=FormWindowState.Minimized);}
 void Pump(object sender,EventArgs args){
  if(inIdle||exiting||IsDisposed)return;
  inIdle=true;
  try{
   NativeMsg msg;
   while(!exiting&&!IsDisposed&&!PeekMessage(out msg,IntPtr.Zero,0,0,0)){
    bool run=Ready();Resolution(run);
    if(!run&&events.Count==0){deadline=0;return;}
    double now=clock.Elapsed.TotalMilliseconds;
    // Do not issue a burst of catch-up frames after a stall or resize.
    if(!run||deadline<now-cadence*0.5)deadline=now;
    if(now<deadline){
     // Sleep until the next frame or pending input, whichever arrives first.
     MsgWaitForMultipleObjectsEx(0,IntPtr.Zero,(uint)Math.Ceiling(deadline-now),0x04ff,4);continue;
    }
    deadline+=cadence;
    Step(deadline-cadence,run?ReadPad():null);
    if(run)Update();
    if(smoke&&clock.ElapsedMilliseconds>400&&state=="home"){events.Add(new {type="keydown",key="Enter"});}
    else if(smoke&&clock.ElapsedMilliseconds>650&&state=="prepare"){events.Add(new {type="keydown",key="Enter"});}
    if(smoke&&clock.ElapsedMilliseconds>1300){
     string audioStatus=bus.Status();
     if(state!="room"||!audioStatus.StartsWith("waveOut=True music=1 frames=")||audioStatus.EndsWith("frames=0"))throw new Exception("Desktop audio smoke "+state+" "+audioStatus);
     File.WriteAllText(Path.Combine(local,"window.txt"),Text+" "+state+" loaded="+js.Eval("memory.bond")+" "+audioStatus);Close();return;
    }
   }
  }finally{inIdle=false;}
 }
 void SetupLoop(){
  if(smoke){ShowInTaskbar=false;Opacity=0;}
  Shown+=delegate{clock.Restart();deadline=0;Application.Idle+=Pump;};
  Activated+=delegate{active=true;deadline=0;};
  Deactivate+=delegate{active=false;Resolution(false);events.Clear();lastMove=-1;pressed.Clear();events.Add(new {type="blur"});};
  FormClosed+=delegate{exiting=true;Application.Idle-=Pump;Resolution(false);bus.Dispose();js.Dispose();};
 }


 void Step(double ms,object pad){string data=json.Serialize(new {ms=ms,pad=pad,focused=test||active&&WindowState!=FormWindowState.Minimized,events=events});events.Clear();lastMove=-1;string[] a=js.Invoke("nativeFrame",data).Split('|');if(a[1].Length>0){if(!test)try{File.WriteAllText(saveFile,a[1]);}catch{js.Eval("saveOK=false");}else File.WriteAllText(Path.Combine(local,"saved.json"),a[1]);}state=a[3];if(cursor!=a[2]){cursor=a[2];Cursor=cursor=="pointer"?Cursors.Hand:cursor=="crosshair"?Cursors.Cross:Cursors.Default;}bus.Push(a[0]);Draw(buf,a,4);if(WindowState!=FormWindowState.Minimized)Invalidate(Area());}
 void Play(int f){try{if(!notes.ContainsKey(f)){var ms=new MemoryStream();var w=new BinaryWriter(ms);int n=2304;w.Write(Encoding.ASCII.GetBytes("RIFF"));w.Write(36+n*2);w.Write(Encoding.ASCII.GetBytes("WAVEfmt "));w.Write(16);w.Write((short)1);w.Write((short)1);w.Write(24000);w.Write(48000);w.Write((short)2);w.Write((short)16);w.Write(Encoding.ASCII.GetBytes("data"));w.Write(n*2);for(int i=0;i<n;i++)w.Write((short)(4600*Math.Sin(i*f*Math.PI/12000.0)*Math.Exp(-5.0*i/n)));ms.Position=0;notes[f]=new SoundPlayer(ms);notes[f].Load();}notes[f].Play();}catch{}}
// Frame protocol uses invariant decimal strings. Fast path integer and decimal coordinates.
 static float F(string s){
  int n=s.Length;if(n==0)return 0;
  int i=s[0]=='-'?1:0;double v=0,k=1;
  for(;i<n;i++){
   int c=s[i]-48;
   if(c>=0&&c<10){v=v*10+c;continue;}
   if(s[i]!='.')return float.Parse(s,CultureInfo.InvariantCulture);
   for(i++;i<n;i++){
    c=s[i]-48;if(c<0||c>9)return float.Parse(s,CultureInfo.InvariantCulture);
    v=v*10+c;k*=10;
   }
  }
  return (float)(s[0]=='-'?-v/k:v/k);
 }


 SolidBrush Brush(string s){SolidBrush b;if(brushes.TryGetValue(s,out b))return b;uint v=uint.Parse(s.Substring(1),NumberStyles.HexNumber);if(s.Length==9)v=(v>>8)|(v<<24);else v|=0xff000000;b=new SolidBrush(Color.FromArgb((int)v));brushes[s]=b;return b;}
 void Draw(Bitmap image,string[] a,int i){using(Graphics g=Graphics.FromImage(image))using(Pen pen=new Pen(Color.White,1))using(StringFormat format=new StringFormat(StringFormat.GenericTypographic)){
 g.InterpolationMode=InterpolationMode.NearestNeighbor;g.TextRenderingHint=TextRenderingHint.AntiAliasGridFit;format.LineAlignment=StringAlignment.Center;format.FormatFlags|=StringFormatFlags.NoWrap;Stack<GraphicsState> st=new Stack<GraphicsState>();g.ScaleTransform(3,3);while(i<a.Length){string k=a[i++];float x,y,r;SolidBrush b;switch(k){
 case "p":{b=Brush(a[i++]);int len=int.Parse(a[i++]);PointF[] pts=new PointF[len];for(int j=0;j<len;j++)pts[j]=new PointF(F(a[i++]),F(a[i++]));g.FillPolygon(b,pts);break;} case "d":{int sx=int.Parse(a[i++]),sy=int.Parse(a[i++]),sw=int.Parse(a[i++]),sh=int.Parse(a[i++]),dx=int.Parse(a[i++]),dy=int.Parse(a[i++]);g.PixelOffsetMode=PixelOffsetMode.Half;g.DrawImage(atlas,new Rectangle(dx,dy,sw,sh),sx,sy,sw,sh,GraphicsUnit.Pixel);g.PixelOffsetMode=PixelOffsetMode.Default;break;}
 case "b":g.ResetTransform();g.DrawImageUnscaled(bg,0,0);g.ScaleTransform(3,3);break;
 case "r":b=Brush(a[i++]);g.FillRectangle(b,F(a[i++]),F(a[i++]),F(a[i++]),F(a[i++]));break;
 case "l":pen.Color=Brush(a[i++]).Color;pen.Width=F(a[i++]);g.DrawLine(pen,F(a[i++]),F(a[i++]),F(a[i++]),F(a[i++]));break;
 case "o":pen.Color=Brush(a[i++]).Color;pen.Width=1;g.DrawRectangle(pen,F(a[i++]),F(a[i++]),F(a[i++]),F(a[i++]));break;
 case "c":case "f":b=Brush(a[i++]);x=F(a[i++]);y=F(a[i++]);r=F(a[i++]);if(k=="c"){pen.Color=b.Color;pen.Width=.8f;g.DrawEllipse(pen,x-r,y-r,2*r,2*r);}else g.FillEllipse(b,x-r,y-r,2*r,2*r);break;
 case "h":b=Brush(a[i++]);x=F(a[i++]);y=F(a[i++]);r=F(a[i++]);float intensity=F(a[i++]);using(var z=new SolidBrush(Color.FromArgb((int)(intensity*34),b.Color)))for(int j=1;j<=9;j++){float size=r*j/9f;g.FillEllipse(z,x-size,y-size,size*2,size*2);}break;
 case "t":b=Brush(a[i++]);x=F(a[i++]);y=F(a[i++]);float sizeText=F(a[i++]);if(!fonts.ContainsKey(sizeText))fonts[sizeText]=new Font("Microsoft YaHei",sizeText,FontStyle.Bold,GraphicsUnit.Pixel);string align=a[i++];format.Alignment=align=="left"?StringAlignment.Near:align=="right"?StringAlignment.Far:StringAlignment.Center;g.DrawString(a[i++],fonts[sizeText],b,new PointF(x,y),format);break;
 case "m":g.TranslateTransform(F(a[i++]),F(a[i++]));break;case "z":g.ScaleTransform(F(a[i++]),F(a[i++]));break;case "a":g.RotateTransform(F(a[i++])*57.29578f);break;case "s":st.Push(g.Save());break;case "u":g.Restore(st.Pop());break;default:throw new Exception("Unknown shape "+k);}}}}
 Rectangle Area(){int w=Math.Min(ClientSize.Width,ClientSize.Height*16/9),h=w*9/16;return new Rectangle((ClientSize.Width-w)/2,(ClientSize.Height-h)/2,w,h);}
// One already composited frame, one opaque blit. Scale inside GDI using pixel replication.
 [StructLayout(LayoutKind.Sequential)] struct BitmapInfo {
  public int size,width,height;public ushort planes,depth;public int compression,bytes,xppm,yppm,used,important;
 }
 [DllImport("gdi32.dll")] static extern int SetStretchBltMode(IntPtr dc,int mode);
 [DllImport("gdi32.dll")] static extern int StretchDIBits(IntPtr dc,int x,int y,int w,int h,int sx,int sy,int sw,int sh,IntPtr bits,ref BitmapInfo info,uint usage,uint rop);
 void Present(Graphics g,Rectangle area){
  if(area.Width<=0||area.Height<=0)return;
  // A clipped window can report zero scanlines. Retry on the next repaint.
  if(g.IsVisible(area)){
   BitmapData pixels=buf.LockBits(new Rectangle(0,0,buf.Width,buf.Height),ImageLockMode.ReadOnly,PixelFormat.Format32bppPArgb);
   try{
    if(pixels.Stride==pixels.Width*4){
     var info=new BitmapInfo{size=40,width=pixels.Width,height=-pixels.Height,planes=1,depth=32};
     var dc=g.GetHdc();int mode=SetStretchBltMode(dc,3);
     try{
      int n=StretchDIBits(dc,area.X,area.Y,area.Width,area.Height,0,0,info.width,pixels.Height,pixels.Scan0,ref info,0,0x00cc0020);
      if(n!=0&&n!=-1)return;
     }finally{if(mode!=0)SetStretchBltMode(dc,mode);g.ReleaseHdc(dc);}
    }
   }finally{buf.UnlockBits(pixels);}
  }else return;
  g.CompositingMode=CompositingMode.SourceCopy;g.InterpolationMode=InterpolationMode.NearestNeighbor;g.PixelOffsetMode=PixelOffsetMode.Half;
  g.DrawImage(buf,area,0,0,buf.Width,buf.Height,GraphicsUnit.Pixel);
 }
 protected override void OnPaint(PaintEventArgs e){
  var a=Area();if(a.Width<1||a.Height<1)return;
  if(a.Width!=ClientSize.Width||a.Height!=ClientSize.Height){
   using(var bars=new SolidBrush(BackColor)){
    if(a.Y>0)e.Graphics.FillRectangle(bars,0,0,ClientSize.Width,a.Y);
    if(a.Bottom<ClientSize.Height)e.Graphics.FillRectangle(bars,0,a.Bottom,ClientSize.Width,ClientSize.Height-a.Bottom);
    if(a.X>0)e.Graphics.FillRectangle(bars,0,a.Y,a.X,a.Height);
    if(a.Right<ClientSize.Width)e.Graphics.FillRectangle(bars,a.Right,a.Y,ClientSize.Width-a.Right,a.Height);
   }
  }
  Present(e.Graphics,a);
 }
 static Bitmap LoadAtlas(){
  using(var img=new Bitmap(Assembly.GetExecutingAssembly().GetManifestResourceStream("atlas"))){
   var ready=new Bitmap(img.Width,img.Height,PixelFormat.Format32bppPArgb);
   using(var g=Graphics.FromImage(ready)){g.CompositingMode=CompositingMode.SourceCopy;g.DrawImageUnscaled(img,0,0);}return ready;
  }
 }

 int lastMove=-1;void MouseInput(string type,MouseEventArgs e){var q=Area();if(q.Width<1||q.Height<1)return;if(type=="pointermove"&&lastMove==events.Count-1&&lastMove>=0)events.RemoveAt(lastMove);lastMove=type=="pointermove"?events.Count:-1;events.Add(new {type=type,pointerId=1,pointerType="mouse",button=e.Button==MouseButtons.Right?2:0,clientX=(e.X-q.Left)*480.0/q.Width,clientY=(e.Y-q.Top)*270.0/q.Height,deltaY=-e.Delta});}
 protected override void OnMouseDown(MouseEventArgs e){base.OnMouseDown(e);MouseInput("pointerdown",e);}protected override void OnMouseUp(MouseEventArgs e){base.OnMouseUp(e);MouseInput("pointerup",e);}protected override void OnMouseMove(MouseEventArgs e){base.OnMouseMove(e);MouseInput("pointermove",e);}protected override void OnMouseWheel(MouseEventArgs e){base.OnMouseWheel(e);MouseInput("wheel",e);}
 static string KeyName(Keys k){if(k==Keys.Space)return " ";if(k==Keys.Enter)return "Enter";if(k>=Keys.Left&&k<=Keys.Down)return "Arrow"+k.ToString();if(k>=Keys.D0&&k<=Keys.D9)return ((int)k-48).ToString();return k.ToString();}
 protected override bool IsInputKey(Keys k){return k>=Keys.Left&&k<=Keys.Down||base.IsInputKey(k);}
 protected override void OnKeyDown(KeyEventArgs e){base.OnKeyDown(e);if(!pressed.Add(e.KeyCode))return;if(e.KeyCode==Keys.F11){deadline=0;if(!full){was=WindowState;if(was==FormWindowState.Maximized)WindowState=FormWindowState.Normal;before=Bounds;FormBorderStyle=FormBorderStyle.None;Bounds=Screen.FromControl(this).Bounds;}else{FormBorderStyle=FormBorderStyle.Sizable;Bounds=before;WindowState=was;}full=!full;Invalidate();return;}events.Add(new{type="keydown",key=KeyName(e.KeyCode)});}
 protected override void OnKeyUp(KeyEventArgs e){base.OnKeyUp(e);pressed.Remove(e.KeyCode);events.Add(new{type="keyup",key=KeyName(e.KeyCode)});}
 void ExpectPad(string expr,string title){if(js.Eval("!!("+expr+")")!="true")throw new Exception("Controller check: "+title);}
 string ControllerChecks(){
  Controllers.Verify();
  double n=1300;
  int[] b=new int[16];double[] axes=new double[4];var pad=new{id="pad-one",buttons=b,axes=axes};
  js.Eval("last=0;draftRole=0;switchTo('home');render()");
  Step(n+=20,pad);b[0]=1;Step(n+=20,pad);ExpectPad("state==='prepare'","A opens hall");
  b[0]=0;Step(n+=20,pad);b[9]=1;Step(n+=20,pad);ExpectPad("state==='room'","Menu enters dungeon");
  b[9]=0;axes[0]=.1;js.Eval("var inputX=hero.x;rocks=[];enemies=[]");Step(n+=20,pad);ExpectPad("hero.x===inputX","stick dead zone");
  axes[0]=.9;axes[3]=-.95;Step(n+=20,pad);ExpectPad("hero.x>inputX&&bullets.length===0","move and aim");
  axes[0]=0;b[7]=1;Step(n+=20,pad);ExpectPad("bullets.length===1&&Math.abs(bullets[0].a+Math.PI/2)<.03","right trigger fires toward right stick");
  b[7]=0;axes[3]=0;b[5]=1;Step(n+=20,pad);ExpectPad("hero.spell===1","bumper switches weapon");
  b[5]=0;b[0]=1;Step(n+=20,pad);ExpectPad("hero.roll>0","A dodges");
  Step(n+=20,null);ExpectPad("state==='pause'&&!connected","unplug pauses");
  b[0]=0;b[9]=1;var second=new{id="pad-two",buttons=b,axes=axes};
  Step(n+=20,second);ExpectPad("state==='pause'&&connected&&!padFire","held reconnect does not act");
  b[9]=0;Step(n+=20,second);b[9]=1;Step(n+=20,second);ExpectPad("state==='room'","reconnected pad resumes");
  b[9]=0;Step(n+=20,second);js.Eval("equip(6);hero.roll=0;hero.lock=0");b[6]=1;Step(n+=20,second);ExpectPad("hero.guard","left trigger guards");
  return " controller=movement,aim,fire,dodge,weapons,guard,unplug,reconnect";
 }

 string MusicFlowChecks(){
  return js.Eval(@"(function(){
   function check(i,s){if(trackID()!==i||state!==s)throw Error('BGM: '+s+' track='+trackID());}
   switchTo('home');check(0,'home');prep();check(0,'prepare');reset();check(1,'room');
   let first=runNumber;room=5;startRoom();check(1,'film');finishAct();check(1,'room');
   pause();check(1,'pause');pause();check(1,'room');
   damage(monarch,99999);update(.01);check(2,'film');finishAct();check(2,'pact');
   venture();check(2,'room');reward();check(2,'bless');visit('bless');check(2,'shop');leaveStore();check(2,'bless');
   choose(0);check(2,'film');finishAct();damage(monarch,99999);update(.01);check(2,'roar');finishRoar();
   damage(monarch,99999);update(.01);check(2,'film');reel.q=2.4;skipAct();update(.25);update(.35);check(2,'win');
   back();check(0,'home');openTheatre();playAct(3,true);check(0,'film');finishAct();check(0,'theatre');
   back();prep();reset();check(1,'room');if(runNumber!==first+1)throw Error('BGM run identity');
   hero.inv=0;hurt(99);check(1,'dead');reset();check(1,'room');if(runNumber!==first+2)throw Error('BGM retry identity');
   return ' music-flow=ok';
  })()");
 }
 string MoreTests(){string log="";js.Eval("memory.bond=false;switchTo('home')");js.Invoke("nativeLoad",File.ReadAllText(Path.Combine(local,"saved.json")));log+=" restored="+js.Eval("memory.bond");int[] buttons=new int[16];double[] axes=new double[]{0,0,0,0};var pad=new {buttons=buttons,axes=axes};Step(1050,pad);buttons[0]=1;Step(1070,pad);log+=" A="+state;buttons[0]=0;Step(1090,pad);buttons[9]=1;Step(1110,pad);log+=" start="+state;buttons[9]=0;buttons[3]=1;axes[0]=1;axes[3]=-1;Step(1130,pad);log+=" Y="+js.Eval("!!ally")+" aimOnly="+js.Eval("bullets.length");buttons[3]=0;buttons[7]=1;Step(1150,pad);log+=" RT="+js.Eval("bullets.length")+" angle="+js.Eval("bullets[0].a");buttons[7]=0;buttons[5]=1;Step(1170,pad);log+=" RB="+js.Eval("hero.spell");Step(1190,null);log+=" unplug="+state;js.Eval("switchTo('help')");Step(1210,null);js.Eval("reset();reward()");Step(1230,null);js.Eval("room=2;choose(0)");Step(1250,null);log+=" shop="+state;js.Eval("room=7;startRoom();finishAct();enemies[0].hp=1000");Step(1270,null);js.Eval("finishRoar();damage(enemies[0],5000);update(.01);finishAct()");Step(1290,null);log+=" end="+state;return log;}
 string BattleChecks(){string r=js.Eval(@"(function(){muted=false;reset();equip(6);rocks=[];enemies=[];spawn('moth',270,142);var f=enemies[0];keys.j=true;update(.01);keys.j=false;for(let z=0;z<10;z++)update(.01);if(f.hp>=f.max)throw Error('swing');hero.inv=0;var before=hero.shield;var orb=cast(255,142,Math.PI,70,1,true,2,red);keys.k=true;update(.01);if(hero.shield!==before||orb.life>0||hero.parry<=0)throw Error('parry');for(var i=0;i<8;i++){room=i;startRoom();finishAct();render()}return ' melee=yes parry=yes';})()");Step(1390,null);js.Eval("room=4;startRoom();finishAct();equip(7);keys.k=true");Step(1410,null);buf.Save(Path.Combine(local,"melee.png"));js.Eval("switchTo('audio')");Step(1430,null);return r;}

 string TigerChecks(){
 int n=1500;
 js.Eval("navMode=false;switchTo('home');draftRole=3;prep()");Step(n,null);buf.Save(Path.Combine(local,"select.png"));
 for(int i=0;i<5;i++){
  js.Eval("draftRole="+(i+3)+";reset();rocks=[];enemies=[];particles=[];toastT=0;hero.x=144;hero.y=143;hero.inv=0;spawn('sentinel',185,143);spawn('shell',225,144);spawn('mirror',219,98);spawn('shade',170,193);spawn('moth',312,182);for (let foe of enemies){foe.hp=foe.max=780;foe.cd=5};keys.j=true");
  Step(n+=20,null);js.Eval("keys.j=false;if(!hero.fire||hero.spell!==hero.role+6)throw Error('attack');ignite();if(!action)throw Error('cast');");
  int ticks=new int[]{7,11,9,9,8}[i];for(int j=0;j<ticks;j++)Step(n+=40,null);buf.Save(Path.Combine(local,"skill"+i+".png"));
  js.Eval("for(let z=0;z<165;z++)update(.01);if(!hero.skillWait||action||!chainMax||!isFinite(hero.x))throw Error('skill');keys.k=true;update(.01);if(!hero.guard)throw Error('guard');switchTo('gear')");Step(n+=30,null);
 }
 return " tigers=5";
}

string HallChecks(){
 int n=4000;js.Eval("navMode=false;draftRole=3;memory.bond=false;prep();t=1.1");Step(n,null);buf.Save(Path.Combine(local,"hall.png"));
 js.Eval("chooseRole(0);openArmory()");Step(n+=20,null);buf.Save(Path.Combine(local,"gear.png"));
 js.Eval("takeSpell(0);chooseRole(5);reset();hero.inv=0;toastT=0;keys.d=true;keys.j=true");Step(n+=20,null);buf.Save(Path.Combine(local,"wave.png"));
 for(int level=5;level<=7;level+=2){
  js.Eval("room="+level+";startRoom();finishAct();hero.inv=60;toastT=0;hero.x=275;hero.y=183;monarch.hp=monarch.max*.45;for(let step=0;step<253;step++)update(.01);hero.inv=0;turnTo(hero,-1.9)");
  Step(n+=28,null);buf.Save(Path.Combine(local,"boss"+level+".png"));
  js.Eval("hero.inv=90");for(int i=0;i<70;i++)Step(n+=42,null);
  js.Eval("if(!isFinite(monarch.hp)||monarch.phase!==2)throw Error('phase');");
 }
 return " hall=true bosses=2";
}

string VoiceChecks(){
 int n=16000;js.Eval("muted=false;openStudio()");Step(n,null);buf.Save(Path.Combine(local,"studio.png"));
 js.Eval("beginRoar(true)");for(int j=0;j<10;j++)Step(n+=35,null);js.Eval("cutTime=2.52");Step(n+=20,null);buf.Save(Path.Combine(local,"roar.png"));
 js.Eval("finishRoar();if(state!=='studio')throw Error('preview');draftRole=5;reset();room=7;startRoom();finishAct();damage(monarch,9000);update(.01);if(state!=='roar'||monarch.hp!==2025)throw Error('transition');for(let k=0;k<460;k++)update(.01);if(state!=='room'||monarch.stage!=='awake'||hero.inv<1)throw Error('resume');");
 Step(n+=30,null);js.Eval("hero.inv=120;hero.x=300;hero.y=182;for(let k=0;k<255;k++)update(.01)");Step(n+=16,null);buf.Save(Path.Combine(local,"phase2.png"));
 for(int i=0;i<425;i++)Step(n+=48,null);
 js.Eval("damage(monarch,5000);update(.01);finishAct();if(state!=='win')throw Error('ending')");return " studio=ok roar=ok phase2=ok ending=ok";
}

string CrewChecks(){
 int n=42000;js.Eval("memory.bond=true;draftRole=3;prep();openDen();selection=4;focusIndex=4");Step(n,null);buf.Save(Path.Combine(local,"pets.png"));
 js.Eval("choosePet(4,true);if(!riding())throw Error('ride');");Step(n+=30,null);buf.Save(Path.Combine(local,"riding.png"));
 js.Eval("openMuseum()");Step(n+=25,null);buf.Save(Path.Combine(local,"museum.png"));js.Eval("back();chooseRole(0);openArmory()");Step(n+=30,null);buf.Save(Path.Combine(local,"models.png"));
 js.Eval("takeSpell(1);chooseRole(5);reset();summon();hero.inv=8;toastT=0;keys.d=true;for(let i=0;i<34;i++)update(.01);if(!pet||!ally||!riding())throw Error('partners');");
 Step(n+=10,null);buf.Save(Path.Combine(local,"team.png"));
 js.Eval("toggleRide();for(let i=0;i<120;i++)update(.01);if(riding()||!isFinite(pet.x)||!isFinite(ally.x))throw Error('walk');keys.d=false");
 Step(n+=20,null);buf.Save(Path.Combine(local,"foot.png"));
 js.Eval("for(let index=0;index<12;index++){choosePet(index,canRide(index));reset();rocks=[];enemies=[];spawn('mirror',267,142);enemies[0].stun=20;for(let j=0;j<140;j++)update(.01);if(enemies[0].hp>=enemies[0].max)throw Error('pet '+index);render()}choosePet(4,true);memory.bond=true;saveProgress()");
 Step(n+=40,null);return " zodiac=12 riding=4 minions=ok";
}

string CityChecks(){
 int n=52000;js.Eval("navMode=false;prep();openBook();book=2");Step(n+=30,null);buf.Save(Path.Combine(local,"bestiary.png"));
 js.Eval("back();memory.zodiac=4;memory.ride=false;draftRole=5;reset();room=4;startRoom();finishAct();hero.coins=33;hero.hp=4;hero.shield=2;hero.x=240;hero.y=113;visit('room');if(state!=='shop')throw Error('door');shopKey('d');for(let j=0;j<250;j++)update(.01);if(levelTime!==0)throw Error('freeze');");
 Step(n+=30,null);buf.Save(Path.Combine(local,"shop.png"));
 js.Eval("buy(1);buy(1);leaveStore();if(hero.coins!==30||hero.shield!==3||state!=='room')throw Error('price');hero.inv=0;let tr=traps[0];hero.x=tr.x;hero.y=tr.y;enemies=[];spawn('orc',tr.x,tr.y);levelTime=3.02;spikeTick(.01);spikeTick(.01);if(hero.shield!==2||enemies[0].hp!==enemies[0].max-8)throw Error('spike');");
 js.Eval("room=6;startRoom();finishAct();toastT=0;cutSpeech();levelTime=3.09;hero.inv=4;hero.x=256;hero.y=156;enemies=[];spawn('orc',174,154);spawn('slime',293,207);spawn('goblin',102,190);spawn('vampire',372,100);spawn('sentinel',75,129);spawn('moth',403,188);spawn('wisp',280,82);spawn('shell',342,199);for(let mob of enemies)mob.cd=2;sourceKind='vampire';for(let k=-1;k<2;k++)cast(372,100,2.66+k*.23,100,1,true,2.6,red);sourceKind='sentinel';cast(75,129,.12,110,1,true,2,gold);sourceKind='';for(let k=0;k<34;k++)update(.01);levelTime=3.14;turnTo(hero,3.1)");
 Step(n+=16,null);buf.Save(Path.Combine(local,"spike.png"));
 js.Eval("hero.x=688;hero.y=341;followCam();if(cam.x<307||cam.y<165)throw Error('pan');");Step(n+=36,null);buf.Save(Path.Combine(local,"east.png"));
 js.Eval("memory.ride=true;saveProgress()");Step(n+=30,null);return " market=ok freeze=ok spikes=ok bestiary=12 scroll=ok";
}


string FilmChecks(){
 int n=54000;
 js.Eval("switchTo('home');navMode=false;draftRole=3;openTheatre()");
 Step(n,null);buf.Save(Path.Combine(local,"theatre.png"));
 string stored=js.Eval("JSON.stringify(memory)");
 for(int i=0;i<4;i++){
  js.Eval("playAct("+i+",true)");
  int step=0;
  foreach(double sample in new double[]{.32,1.08,1.73,2.22,2.89,3.9,4.6}){
   if(i<2&&sample>4.05)break;
   js.Eval("reel.q="+sample.ToString(CultureInfo.InvariantCulture));
   Step(n+=17,null);buf.Save(Path.Combine(local,"scene"+i+"-"+step+".png"));step++;
  }
  js.Eval("finishAct();if(state!=='theatre')throw Error('replay return')");
 }
 if(js.Eval("JSON.stringify(memory)")!=stored)throw new Exception("preview wrote memory");
 js.Eval("draftRole=6;reset();room=5;startRoom();if(reel.k!==0)throw Error('intro 6');var wonBefore=memory.won;for(let i=0;i<425;i++)update(.01);if(state!=='room')throw Error('reveal');damage(monarch,90000);update(.01);if(reel.k!==2||memory.won!==wonBefore+1)throw Error('pact film');");
 Step(n+=16,null);js.Eval("for(let i=0;i<535;i++)update(.01);if(state!=='pact'||memory.won!==wonBefore+1)throw Error('pact end');venture();if(room!==6||!ally)throw Error('escort');room=7;startRoom();if(reel.k!==1)throw Error('intro 8');finishAct();var echoBefore=memory.echoes;damage(monarch,99999);update(.01);if(state!=='roar')throw Error('phase');finishRoar();damage(monarch,99999);update(.01);if(reel.k!==3||memory.echoes!==echoBefore+1)throw Error('shatter')");
 js.Eval("reel.q=2.40");Step(n+=16,null);
 buf.Save(Path.Combine(local,"finale-fixed.png"));
 js.Eval("reel.q=5.66");Step(n+=16,null);
 if(state!="film"||buf.GetPixel(0,0).ToArgb()!=unchecked((int)0xff07091b)||buf.GetPixel(720,405).ToArgb()!=unchecked((int)0xff07091b))throw new Exception("Finale did not fade to solid color");
 js.Eval("for(let i=0;i<22;i++)update(.01);if(state!=='win'||memory.echoes!==echoBefore+1||reel!==null||finalReveal()<=0)throw Error('win');");
 events.Add(new {type="keydown",key="Escape"});Step(n+=16,null);if(state!="win")throw new Exception("Input reached the hall through the victory fade");
 js.Eval("for(let i=0;i<34;i++)update(.01);if(finalReveal()!==0)throw Error('reveal');");Step(n+=16,null);
 events.Add(new {type="pointerdown",pointerId=1,pointerType="mouse",button=0,clientX=240,clientY=214});Step(n+=16,null);if(state!="prepare")throw new Exception("Victory return did not open the hall");
 Step(n+=16,null);return " scenes=4 preview=ok rewards=once";
}

string WeaponChecks(){
 int ms=57000;
 js.Eval("memory.zodiac=-1;memory.ride=false;memory.soft=false;keys={};muted=false;memory.effects=true;navMode=false;");
 for(int id=0;id<16;id++){
  js.Eval("(function(id){draftRole=id<9?0:id===14?5:id===15?7:id-6;reset();if(id<9)equip(id);rocks=[];enemies=[];particles=[];hero.x=330;hero.y=247;hero.inv=toastT=0;hero.combo=id===14?2:0;followCam();if(id===15){spawn('moth',354,247);enemies[0].hp=999}shoot(0);if(!hero.stroke||hero.stroke.id!==id)throw Error('stroke '+id);if(id===7&&soundEvents.indexOf('s330')<0)throw Error('thunder');enemies=[];flints=[];nums=[];particles=[];cinema=cinema.filter(z=>z.k!=='impact');hitPause=0;let dt=hero.stroke.d*(id===7?.32:id<6?.66:.38);for(let i=0;i<6;i++)update(dt/6);})("+id+")");
  Step(ms+=1,null);buf.Save(Path.Combine(local,"weapon"+id+".png"));
 }
 js.Eval("memory.zodiac=1;memory.ride=true;draftRole=5;reset();hero.inv=0;shoot(0);");
 Step(ms+=30,null);buf.Save(Path.Combine(local,"rider.png"));
 js.Eval("if(!riding())throw Error('mount');keys.k=true;update(.01);if(hero.stroke||!hero.guard)throw Error('guard cancel');keys.k=false;update(.01);hero.combo=2;shoot(1.4);if(hero.stroke.id!==14)throw Error('swap');roll();if(hero.stroke)throw Error('roll cancel');");
 return " weapons=16 thunder=yes mounted-grip=yes interrupts=ok";
}

string FlowChecks(){
 int ms=58200;
 js.Eval(System.Text.Encoding.UTF8.GetString(Convert.FromBase64String("ZnVuY3Rpb24gZXhoaWJpdGlvbjEwKGkpewogbWVtb3J5LnJpZGU9ZmFsc2U7bWVtb3J5LnpvZGlhYz0tMTttZW1vcnkuc29mdD1mYWxzZTtkcmFmdFJvbGU9aTtkcmFmdFNwZWxsPTA7a2V5cz17fTtyZXNldCgpO3JvY2tzPVtdO3RyYXBzPVtdO2VuZW1pZXM9W107cGFydGljbGVzPVtdO2FsbHk9cGV0PW51bGw7dG9hc3RUPTA7aGVyby5pbnY9MDsKIGhlcm8ueD0zMzA7aGVyby55PTI0Nztmb2xsb3dDYW0oKTsKIGxldCBwbGFjZXM9aT09PTA/W1sxNzAsMF0sWzE4MCwyNF0sWzE3OCwtNjZdXTppPT09MT9bWzU2LDBdLFs3NCwzOF0sWzEzNiwyMV0sWy01NSwtMjZdLFstNzcsMzRdLFsxMDEsLTYyXV06aT09PTI/W1s1NiwwXSxbLTQ3LC0zMl0sWzEwMywtNTddLFs5Nyw0OV1dOmk9PT03P1tbNzUsLTE4XSxbMTMwLDMwXSxbMTQwLC00Ml1dOltbNTMsMF0sWzEwMCwxN10sWzE1NCwtMTFdLFsxNzksMjNdXTsKIGxldCBqPTA7Zm9yKGxldCBwIG9mIHBsYWNlcyl7c3Bhd24oWydzZW50aW5lbCcsJ21pcnJvcicsJ21vdGgnLCdzaGFkZSddW2orKyU0XSxoZXJvLngrcFswXSxoZXJvLnkrcFsxXSk7bGV0IGU9ZW5lbWllc1tlbmVtaWVzLmxlbmd0aC0xXTtlLmhwPWUubWF4PTQ1MDA7ZS5zdHVuPTYwO2UuY2Q9MjB9CiB0dXJuVG8oaGVybywwKTtpZ25pdGUoKTtpZighaSlrZXlzLmo9dHJ1ZQp9CmZ1bmN0aW9uIGFkdmFuY2UxMChuKXtmb3IobGV0IGo9MDtqPG47aisrKXVwZGF0ZSguMDA1KX0KZnVuY3Rpb24gdmVyaWZ5MTAoKXsKIGxldCByZXN1bHRzPVtdOwogZnVuY3Rpb24gY2hlY2sob2ssbXNnKXtpZighb2spdGhyb3cgRXJyb3IobXNnKTtyZXN1bHRzLnB1c2gobXNnKX0KIGV4aGliaXRpb24xMCgwKTtsZXQgaD1oZXJvO2tleXMuaj1mYWxzZTsKIGNoZWNrKGgucHlyZSYmaC5weXJlLmFybW9yPT09NSYmaC5jb3JlPT09OCwnZml2ZSBhcm1vcicpOwogaC5zaGllbGQ9MjtoLmludj0wO2h1cnQoMyk7Y2hlY2soaC5zaGllbGQ9PT0yJiZoLnB5cmUuYXJtb3I9PT0yLCdwcmlvcml0eScpO2guaW52PTA7aHVydCgzKTtjaGVjayhoLnNoaWVsZD09PTEmJmgucHlyZS5hcm1vcj09PTAmJmguaHA9PT02LCdvdmVyZmxvdycpOwogYWR2YW5jZTEwKDE1OTkpO2NoZWNrKGgucHlyZSYmaC5jb3JlPjAsJ2FsaXZlIGF0IDcuOTk1Jyk7YWR2YW5jZTEwKDEpO2NoZWNrKCFoLnB5cmUmJmguY29yZT09PTAmJmgubWF4Uz09PTMsJ2V4cGlyZXMgYXQgOCcpOwogZXhoaWJpdGlvbjEwKDApO2FkdmFuY2UxMCg2Myk7aD1oZXJvO2NoZWNrKGgucHlyZS5jb3VudD09PTEmJmgucHlyZS5zaWRlPT09LTEmJmJ1bGxldHMuc29tZShiPT5iLnNvbGFyKSwnYmFsbCcpOwogYWR2YW5jZTEwKDE2KTtjaGVjayhoLnB5cmUuY291bnQ9PT0yJiZoLnB5cmUuc2lkZT09PTEmJmgucHlyZS5iZWFtJiZlbmVtaWVzWzBdLmhwPT09NDQ2NiwnYmVhbScpOwogYWR2YW5jZTEwKDMwKTtjaGVjayhlbmVtaWVzWzBdLmhwPT09NDQyOSYmZW5lbWllc1sxXS5ocD09PTQ0NjMmJmVuZW1pZXNbMl0uaHA9PT00NTAwLCdzcGxhc2ggYW5kIGJlYW0nKTsKIGFkdmFuY2UxMCg0MCk7Y2hlY2soaC5weXJlLmNvdW50PT09MyYmaC5weXJlLnNpZGU9PT0tMSwnYWx0ZXJuYXRlJyk7CiBzdGFydFJvb20oKTtjaGVjayghaGVyby5weXJlJiYhaGVyby5jb3JlJiZoZXJvLm1heFM9PT0zLCdyZXNldCcpOwogZm9yKGxldCBpPTE7aTw9NztpKyspewogIGV4aGliaXRpb24xMChpKTtsZXQgcT1hY3Rpb24sZmlyc3Q9ZW5lbWllc1swXTtpZ25pdGUoKTtjaGVjayhxPT09YWN0aW9uLCdsb2NrJytpKTsKICBpZihpPT09MSljaGVjayhxLmNlbnRlcnMubGVuZ3RoPj0xMCwnd2F0ZXInKTsKICBhZHZhbmNlMTAoMjA3KTsKICBjaGVjayghYWN0aW9uJiZmaXJzdC5ocDw0NTAwLCdoaXQnK2kpOwogIGlmKGk9PT0xKWNoZWNrKGZpcnN0LmhwPT09NDM0OSYmcS5oaXRzLnNpemU9PT02LCd3YXRlciBhcmVhJyk7CiAgaWYoaT09PTIpY2hlY2soZmlyc3QuaHA9PT00MzE0JiZxLmhpdHMuc2l6ZT09PTQmJnEuY3V0LCdzaW5nbGUgY3V0Jyk7CiAgaWYoaT09PTUpY2hlY2socS5zdGVwPT09Nywnc2V2ZW4gc3RlcHMnKTsKICBpZihpPT09NyljaGVjayhxLnN0ZXA9PT0zLCdhcnJvdyB3YXZlcycpOwogfQogZm9yKGxldCBpIG9mIFswLDMsNSw3XSl7CiAgZXhoaWJpdGlvbjEwKGkpO2tleXMuaj1mYWxzZTtoPWhlcm87YWN0aW9uPWgucHlyZT1udWxsO2guY29yZT0wO2guY2Q9MDtoLmZpcmU9MDsKICBsZXQgZT1lbmVtaWVzWzBdO2UueD1oLngrMjQ7ZS55PWgueTsKICBpZihpPT09MCllcXVpcCg2KTtpZihpPT09NSloLmNvbWJvPTI7CiAgc2hvb3QoMCk7bGV0IGFydD1oLnN0cm9rZTsKICBjaGVjayhhcnQmJmVkZ2VkKGFydC5pZCkmJmUuaHA9PT00NTAwLCd3aW5kdXAnK2kpOwogIGFkdmFuY2UxMChNYXRoLmNlaWwoYXJ0LmQqOTIpKTtsZXQgdmFsdWU9ZS5ocDsKICBjaGVjayh2YWx1ZTw0NTAwJiZhcnQuYmVmb3JlSW1wYWN0PT09bnVsbCwnY29udGFjdCcraSk7CiAgYWR2YW5jZTEwKE1hdGguY2VpbChhcnQuZCoxMjMpKTtjaGVjayhlLmhwPT09dmFsdWUmJiFoLnN0cm9rZSwnZm9sbG93IHRocm91Z2gnK2kpCiB9CiByZXR1cm4gcmVzdWx0cy5sZW5ndGgKfQo=")));
 string verified=js.Eval("verify10()");
 if(verified!="41")throw new Exception("skills "+verified);
 int[] shots=new int[]{90,50,73,65,84,85,64,90};
 for(int i=0;i<8;i++){
  js.Eval("exhibition10("+i+");advance10("+shots[i]+")");
  Step(ms+=8,null);buf.Save(Path.Combine(local,"art"+i+".png"));
 }
 js.Eval("exhibition10(0);advance10(42)");
 Step(ms+=8,null);buf.Save(Path.Combine(local,"fireball10.png"));
 js.Eval("exhibition10(3);action=null;cinema=[];hero.snap=0;hero.aimLock=0;shoot(0);advance10(43)");
 Step(ms+=8,null);buf.Save(Path.Combine(local,"cut10.png"));
 return " skills=8 checks="+verified+"";
}

void Check(){Step(16,ReadPad());buf.Save(Path.Combine(local,"home.png"));string log=state;js.Eval("draftRole=0");for(int j=1;j<=2;j++){events.Add(new{type="keydown",key="Enter"});Step(j*30,null);log+=" "+state;}Step(100,null);log+=" idle="+js.Eval("bullets.length");events.Add(new{type="keydown",key="j"});Step(145,null);log+=" fire="+js.Eval("bullets.length");buf.Save(Path.Combine(local,"fight.png"));var sw=Stopwatch.StartNew();for(int i=0;i<50;i++)Step(160+i*16,null);log+=" ms/50="+sw.ElapsedMilliseconds;js.Eval("room=5;startRoom();finishAct();damage(enemies[0],5000);update(.01);finishAct()");Step(990,null);log+=" "+state;events.Add(new{type="keydown",key="Enter"});Step(1020,null);log+=" "+state+" ally="+js.Eval("!!ally");buf.Save(Path.Combine(local,"ally.png"));log+=MoreTests()+bus.Verify()+BattleChecks()+js.Eval(@"(function(){reset();perks[1][3]();equip(6);keys.k=true;update(.01);keys.k=false;update(.01);room=7;startRoom();finishAct();hero.inv=0;ignite();if(!hero.pyre||hero.cd>19.11)throw Error('night');hero.inv=0;hurt(1);if(hero.shield!==3||hero.pyre.armor!==4)throw Error('shield');enemies[0].hp=1000;update(.01);if(enemies.some(e=>blocked(e.x,e.y,e.r)))throw Error(234);return ' night=ok spawn=ok';})()");log+=TigerChecks()+HallChecks()+VoiceChecks()+CrewChecks()+CityChecks()+FilmChecks()+WeaponChecks()+FlowChecks()+ControllerChecks()+MusicFlowChecks();File.WriteAllText(Path.Combine(local,"result.txt"),log);}
}


