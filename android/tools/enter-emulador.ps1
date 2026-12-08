# Enter do teclado do PC no emulador: sem a repetição do Windows.
#
# Problema: o emulador repassa ao Android a repetição de tecla do Windows. Segurando o Enter, o
# launcher do Google TV abre o menu (toque longo) e as repetições seguintes caem no item do menu;
# ao soltar, o keyup clica nele. No D-pad do Extended Controls o Android recebe só um keydown e
# gera a repetição sozinha: o menu abre e o keyup ao soltar não clica; o clique vem num novo Enter.
#
# Solução (só no PC, o emulador e o app não mudam): com a janela do emulador em foco, este filtro
# deixa passar o primeiro keydown do Enter e o keyup, e descarta as repetições do Windows. O
# Android recebe o mesmo fluxo do Extended Controls. As outras teclas passam normalmente.
#
# Pause liga e desliga o filtro. Uso: npm run android:enter (deixe a janela aberta; Ctrl+C sai).

Add-Type -TypeDefinition @'
using System;
using System.Diagnostics;
using System.Runtime.InteropServices;

public static class FiltroEnter {
  const int WH_KEYBOARD_LL = 13;
  const int WM_KEYDOWN = 0x100, WM_KEYUP = 0x101, WM_SYSKEYDOWN = 0x104, WM_SYSKEYUP = 0x105;
  const int VK_RETURN = 0x0D, VK_PAUSE = 0x13;
  const int LLKHF_INJECTED = 0x10;

  delegate IntPtr Proc(int nCode, IntPtr wParam, IntPtr lParam);
  [StructLayout(LayoutKind.Sequential)] struct MSG { public IntPtr h; public uint m; public IntPtr w, l; public uint t; public int x, y; }

  [DllImport("user32.dll")] static extern IntPtr SetWindowsHookEx(int id, Proc fn, IntPtr mod, uint thread);
  [DllImport("user32.dll")] static extern IntPtr CallNextHookEx(IntPtr hook, int n, IntPtr w, IntPtr l);
  [DllImport("user32.dll")] static extern int GetMessage(out MSG msg, IntPtr h, uint min, uint max);
  [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
  [DllImport("kernel32.dll")] static extern IntPtr GetModuleHandle(string name);

  static Proc proc = Callback;   // referência fixa: o coletor de lixo não pode recolher o delegate
  static bool ligado = true;
  static bool abaixo = false;    // Enter já apertado: os próximos keydown são repetição

  static bool EmuladorEmFoco() {
    uint pid;
    GetWindowThreadProcessId(GetForegroundWindow(), out pid);
    try { return Process.GetProcessById((int)pid).ProcessName == "qemu-system-x86_64"; }
    catch { return false; }
  }

  static IntPtr Callback(int n, IntPtr w, IntPtr l) {
    if (n >= 0) {
      int vk = Marshal.ReadInt32(l);
      int flags = Marshal.ReadInt32(l, 8);
      int msg = (int)w;
      bool desce = msg == WM_KEYDOWN || msg == WM_SYSKEYDOWN;
      bool sobe = msg == WM_KEYUP || msg == WM_SYSKEYUP;
      if ((flags & LLKHF_INJECTED) == 0) {
        if (vk == VK_PAUSE && desce) {
          ligado = !ligado;
          Console.WriteLine(ligado ? "Filtro do Enter: LIGADO" : "Filtro do Enter: desligado (Enter normal)");
        } else if (vk == VK_RETURN) {
          if (sobe) abaixo = false;
          else if (desce) {
            bool repeticao = abaixo;
            abaixo = true;
            if (repeticao && ligado && EmuladorEmFoco()) return (IntPtr)1;   // descarta a repetição
          }
        }
      }
    }
    return CallNextHookEx(IntPtr.Zero, n, w, l);
  }

  public static void Rodar() {
    IntPtr hook = SetWindowsHookEx(WH_KEYBOARD_LL, proc, GetModuleHandle(null), 0);
    if (hook == IntPtr.Zero) throw new Exception("não consegui instalar o filtro de teclado");
    Console.WriteLine("Filtro do Enter: LIGADO (Pause liga/desliga, Ctrl+C sai)");
    MSG m;
    while (GetMessage(out m, IntPtr.Zero, 0, 0) > 0) { }
  }
}
'@

[FiltroEnter]::Rodar()
