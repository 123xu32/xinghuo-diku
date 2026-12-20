using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Runtime.CompilerServices;
using System.Runtime.InteropServices;
using Windows.Gaming.Input;

sealed class ControllerFrame {
 public string id { get; private set; }
 public double[] axes { get; private set; }
 public int[] buttons { get; private set; }
 public ControllerFrame(string device,double lx,double ly,double rx,double ry,int[] b){
  id=device;axes=new[]{lx,ly,rx,ry};buttons=b;
 }
}

sealed class Controllers {
 [StructLayout(LayoutKind.Sequential)]
 internal struct XState {
  public uint packet;
  public ushort buttons;
  public byte lt,rt;
  public short lx,ly,rx,ry;
 }
 [DllImport("xinput1_4.dll",EntryPoint="XInputGetState")] static extern uint GetX14(uint slot,out XState state);
 [DllImport("xinput9_1_0.dll",EntryPoint="XInputGetState")] static extern uint GetX910(uint slot,out XState state);
 static uint CallX(uint slot,out XState state,bool modern){return modern?GetX14(slot,out state):GetX910(slot,out state);}
 static readonly int[] XButtons={4096,8192,16384,32768,256,512,0,0,32,16,64,128,1,2,4,8};
 internal static ControllerFrame FromX(int slot,XState state){
  var b=new int[16];
  for(int i=0;i<b.Length;i++)b[i]=(state.buttons&XButtons[i])!=0?1:0;
  b[6]=state.lt>55?1:0;b[7]=state.rt>55?1:0;
  return new ControllerFrame("xinput:"+slot,state.lx/32768.0,-state.ly/32768.0,state.rx/32768.0,-state.ry/32768.0,b);
 }
 internal static ControllerFrame FromWindows(string id,ulong bits,double lt,double rt,double lx,double ly,double rx,double ry){
  // GamepadButtons flags in the order expected by the web Standard Gamepad layout.
  int[] map={4,8,16,32,1024,2048,0,0,2,1,4096,8192,64,128,256,512},b=new int[16];
  for(int i=0;i<b.Length;i++)b[i]=(bits&(ulong)map[i])!=0?1:0;
  b[6]=lt>.22?1:0;b[7]=rt>.22?1:0;
  return new ControllerFrame(id,lx,-ly,rx,-ry,b);
 }

 int xSlot=-1,xApi=2;
 long nextScan;
 bool windowsAvailable=true,windowsActive;
 readonly Stopwatch timer=Stopwatch.StartNew();
 internal ControllerFrame Read(){
  ControllerFrame w;
  if(windowsActive&&TryWindows(out w))return w;
  bool scan=timer.ElapsedMilliseconds>=nextScan;
  if(xSlot>=0||scan){
   XState st;
   if(xSlot>=0&&TryX(xSlot,out st))return FromX(xSlot,st);
   xSlot=-1;
   for(int i=0;i<4&&xApi>0;i++)if(TryX(i,out st)){xSlot=i;return FromX(i,st);}
  }
  if(windowsActive||scan){
   if(!windowsActive&&TryWindows(out w))return w;
   windowsActive=false;
   if(scan)nextScan=timer.ElapsedMilliseconds+250;
  }
  return null;
 }
 bool TryX(int slot,out XState st){
  while(xApi>0){
   try{return CallX((uint)slot,out st,xApi==2)==0;}
   catch(DllNotFoundException){xApi--;}
   catch(EntryPointNotFoundException){xApi--;}
  }
  st=new XState();return false;
 }
 bool TryWindows(out ControllerFrame frame){
  frame=null;
  if(!windowsAvailable)return false;
  try{frame=ReadWindows();windowsActive=frame!=null;}
  catch(TypeLoadException){windowsAvailable=false;}
  catch(System.IO.FileNotFoundException){windowsAvailable=false;}
  catch(PlatformNotSupportedException){windowsAvailable=false;}
  catch(COMException){}
  return frame!=null;
 }
 Gamepad windowsPad;
 int windowsId;
 [MethodImpl(MethodImplOptions.NoInlining)]
 ControllerFrame ReadWindows(){
  var all=Gamepad.Gamepads;
  if(windowsPad==null||!Contains(all,windowsPad)){
   windowsPad=all.Count>0?all[0]:null;
   windowsId++;
  }
  if(windowsPad==null)return null;
  var r=windowsPad.GetCurrentReading();
  return FromWindows("windows:"+windowsId,(ulong)r.Buttons,r.LeftTrigger,r.RightTrigger,r.LeftThumbstickX,r.LeftThumbstickY,r.RightThumbstickX,r.RightThumbstickY);
 }
 static bool Contains(IReadOnlyList<Gamepad> all,Gamepad target){
  for(int i=0;i<all.Count;i++)if(all[i]==target)return true;
  return false;
 }
 internal static void Verify(){
  var x=FromX(2,new XState{buttons=4096|32|16|8|128|512,lt=56,rt=55,lx=-32768,ly=16384,ry=-16384});
  if(x.id!="xinput:2"||x.buttons[0]!=1||x.buttons[1]!=0||x.buttons[5]!=1||x.buttons[6]!=1||x.buttons[7]!=0||x.buttons[8]!=1||x.buttons[9]!=1||x.buttons[11]!=1||x.buttons[15]!=1||x.axes[0]!=-1||x.axes[1]!=-.5||x.axes[3]!=.5)throw new Exception("XInput controller mapping");
  var w=FromWindows("windows:test",4|16|2048|1|256|8192,.21,.23,-1,.5,.75,-.5);
  if(w.buttons[0]!=1||w.buttons[2]!=1||w.buttons[5]!=1||w.buttons[6]!=0||w.buttons[7]!=1||w.buttons[9]!=1||w.buttons[11]!=1||w.buttons[14]!=1||w.axes[1]!=-.5||w.axes[2]!=.75||w.axes[3]!=.5)throw new Exception("Windows.Gaming.Input controller mapping");
 }
}
