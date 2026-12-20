using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Reflection;
using System.IO;
using System.Web.Script.Serialization;
using System.Threading;

sealed partial class MusicTrack {
 public readonly int Id,Run;
 readonly byte[] bytes;
 readonly int[] p=new int[2],ix=new int[2];
 public int Position {get; private set;}
 public MusicTrack(int id,int run,byte[] data){Id=id;Run=run;bytes=data;}
 int Decode(int c,int code){
  int s=Step[ix[c]],d=(s>>3)+((code&4)!=0?s:0)+((code&2)!=0?s>>1:0)+((code&1)!=0?s>>2:0);
  p[c]=Math.Max(-32768,Math.Min(32767,p[c]+((code&8)!=0?-d:d)));
  ix[c]=Math.Max(0,Math.Min(88,ix[c]+Delta[code&7]));
  return p[c];
 }
 public void Next(out int left,out int right){
  int code=bytes[Position++];left=Decode(0,code&15);right=Decode(1,code>>4);
  if(Position==bytes.Length){Position=0;p[0]=p[1]=ix[0]=ix[1]=0;}
 }
}

sealed class AudioBus:IDisposable {
 [StructLayout(LayoutKind.Sequential,Pack=2)] struct Format{public ushort fmt,channels;public uint rate,bytes;public ushort align,bits,size;}
 [StructLayout(LayoutKind.Sequential)] struct Header{public IntPtr data;public uint len,recorded;public IntPtr user;public uint flags,loops;public IntPtr next,reserved;}
 [DllImport("winmm.dll")] static extern int waveOutOpen(out IntPtr device,uint id,ref Format fmt,IntPtr callback,IntPtr user,uint flags);
 [DllImport("winmm.dll")] static extern int waveOutPrepareHeader(IntPtr dev,IntPtr block,int size);
 [DllImport("winmm.dll")] static extern int waveOutWrite(IntPtr dev,IntPtr block,int size);
 [DllImport("winmm.dll")] static extern int waveOutUnprepareHeader(IntPtr dev,IntPtr block,int size);
 [DllImport("winmm.dll")] static extern int waveOutReset(IntPtr dev);
 [DllImport("winmm.dll")] static extern int waveOutClose(IntPtr dev);
 class Layer{public int offset,len,pos;public double gain;public bool voice;}
 const int N=480,Rate=22050,Fade=9261;
 readonly int size=Marshal.SizeOf(typeof(Header));
 IntPtr handle;
 readonly IntPtr[] data=new IntPtr[4],header=new IntPtr[4];
 readonly short[] bank,chunk=new short[N*2];
 readonly byte[][] music=new byte[3][];
 readonly Dictionary<string,int[]> index;
 readonly List<Layer> layers=new List<Layer>();
 readonly object sync=new object();
 bool enabled,musicEnabled;
 MusicTrack track,retiring;
 int blend;
 double oldLevel,volume;
 volatile bool running;
 Thread thread;
 static byte[] Resource(string name){
  using(var s=Assembly.GetExecutingAssembly().GetManifestResourceStream(name)){
   if(s==null)throw new InvalidDataException("Missing sound resource "+name);
   return new BinaryReader(s).ReadBytes((int)s.Length);
  }
 }
 public AudioBus(bool test){
  index=new JavaScriptSerializer().Deserialize<Dictionary<string,int[]>>(System.Text.Encoding.UTF8.GetString(Resource("index")));
  byte[] bytes=Resource("samples");bank=new short[bytes.Length/2];Buffer.BlockCopy(bytes,0,bank,0,bytes.Length);
  for(int i=0;i<3;i++){music[i]=Resource("music"+i);if(music[i].Length==0)throw new InvalidDataException("Empty music "+i);}
  if(test)return;
  try{
   var fmt=new Format{fmt=1,channels=2,rate=Rate,bytes=Rate*4,align=4,bits=16};
   if(waveOutOpen(out handle,0xffffffff,ref fmt,IntPtr.Zero,IntPtr.Zero,0)!=0){handle=IntPtr.Zero;return;}
   for(int i=0;i<4;i++){
    data[i]=Marshal.AllocHGlobal(N*4);header[i]=Marshal.AllocHGlobal(size);
    var h=new Header{data=data[i],len=N*4};Marshal.StructureToPtr(h,header[i],false);
    if(waveOutPrepareHeader(handle,header[i],size)!=0){Dispose();return;}
   }
   running=true;thread=new Thread(Loop);thread.IsBackground=true;thread.Start();
  }catch{Dispose();}
 }
 void Loop(){
  int i=0;
  while(running){
   if((Marshal.ReadInt32(header[i],IntPtr.Size*2+8)&16)==0){
    Mix();Marshal.Copy(chunk,0,data[i],N*2);
    if(waveOutWrite(handle,header[i],size)!=0)break;
    i=(i+1)%4;
   }else Thread.Sleep(3);
  }
 }
 Layer Get(string key){
  int[] v=index[key];bool voice=key[0]=='v';
  return new Layer{offset=v[0],len=v[1],voice=voice,gain=voice?.88:key=="s65"?.64:key=="s13"?.19:key.Length==4?.53:key=="s44"?.72:key.Length==3&&key[1]=='4'?.57:.42};
 }
 public void Push(string commands){
  lock(sync){
   var a=commands.Split(',');int id=int.Parse(a[0]),run=int.Parse(a[3]);
   enabled=a[1]=="1";musicEnabled=a[2]=="1";
   if(id>=0&&(track==null||track.Id!=id||track.Run!=run)){
    retiring=track;oldLevel=track==null?0:Math.Min(1,(double)blend/Fade);blend=0;
    track=new MusicTrack(id,run,music[id]);
   }
   if(!enabled){layers.Clear();return;}
   for(int j=4;j<a.Length;j++){
    string e=a[j];
    if(e=="stopTalk")layers.RemoveAll(z=>z.voice);
    else if(e=="stopAll")layers.Clear();
    else if(index.ContainsKey(e)){
     var fx=Get(e);if(fx.voice)layers.RemoveAll(z=>z.voice);
     if(layers.Count>19)layers.RemoveAt(0);layers.Add(fx);
    }
   }
  }
 }
 void Mix(){
  lock(sync){
   double target=!enabled||!musicEnabled?0:layers.Exists(z=>z.voice)?.12:.32;
   for(int k=0;k<N;k++){
    double left=0,right=0,fx=0;
    if(track!=null){
     int l,r;track.Next(out l,out r);
     double b=Math.Min(1,(double)blend++/Fade);
     if(blend>Fade)blend=Fade;
     left=l*b;right=r*b;
     if(retiring!=null){
      retiring.Next(out l,out r);left+=l*(1-b)*oldLevel;right+=r*(1-b)*oldLevel;
      if(blend>=Fade)retiring=null;
     }
    }
    volume+=(target-volume)*.0025;
    for(int j=layers.Count-1;j>=0;j--){
     var l=layers[j];fx+=bank[l.offset+l.pos++]*l.gain;if(l.pos>=l.len)layers.RemoveAt(j);
    }
    chunk[k*2]=(short)(32100*Math.Tanh((left*volume+fx)/32100));
    chunk[k*2+1]=(short)(32100*Math.Tanh((right*volume+fx)/32100));
   }
  }
 }
 public string Verify(){
  int n=0;
  for(int i=0;i<3;i++){
   Push(i+",1,1,27");var selected=track;bool audible=false,stereo=false;
   for(int j=0;j<100;j++){Mix();audible|=Array.Exists(chunk,s=>s!=0);for(int k=0;k<N;k++)stereo|=chunk[k*2]!=chunk[k*2+1];}
   int pos=selected.Position;
   Push(i+",1,1,27,stopAll");Mix();
   if(!audible||!stereo||retiring!=null||track!=selected||track.Position!=pos+N)throw new Exception("Music stream "+i);
   n++;
  }
  Push("1,1,1,28");if(track.Id!=1||track.Run!=28||track.Position!=0||retiring==null)throw new Exception("Music restart");
  foreach(var k in index.Keys){
   Push("1,0,0,28");for(int i=0;i<26;i++)Mix();
   Push("1,1,0,28,"+k);
   bool ok=false;for(int i=0;i<24&&!ok;i++){Mix();ok=Array.Exists(chunk,v=>v!=0);}
   if(!ok)throw new Exception("Missing sound "+k);
   n++;
  }
  Push("1,0,0,28");Mix();if(Array.Exists(chunk,v=>v!=0))throw new Exception("Mute");
  return " audio="+n+" tracks=3 stereo=ok";
 }
 public string Status(){lock(sync){return "waveOut="+(running&&thread!=null&&thread.IsAlive)+" music="+(track==null?-1:track.Id)+" frames="+(track==null?0:track.Position);}}
 public void Dispose(){
  running=false;if(thread!=null)thread.Join();
  if(handle==IntPtr.Zero)return;
  waveOutReset(handle);
  for(int i=0;i<4;i++)if(header[i]!=IntPtr.Zero){
   waveOutUnprepareHeader(handle,header[i],size);Marshal.FreeHGlobal(header[i]);Marshal.FreeHGlobal(data[i]);
  }
  waveOutClose(handle);handle=IntPtr.Zero;
 }
}