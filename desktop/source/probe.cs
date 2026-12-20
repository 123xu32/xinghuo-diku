using System;
using Windows.Gaming.Input;
class Probe {
 public static void Main(){Console.WriteLine("WGI Gamepads: "+Gamepad.Gamepads.Count);foreach(var p in Gamepad.Gamepads){var r=p.GetCurrentReading();Console.WriteLine(r.Buttons+" "+r.LeftThumbstickX);}
 Console.WriteLine("WGI raw: "+RawGameController.RawGameControllers.Count);foreach(var p in RawGameController.RawGameControllers)Console.WriteLine(p.DisplayName+" "+p.HardwareVendorId+" "+p.HardwareProductId);}
}
