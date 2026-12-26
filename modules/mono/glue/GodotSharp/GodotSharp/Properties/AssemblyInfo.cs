using System.Runtime.CompilerServices;

[assembly: InternalsVisibleTo("GodotSharpEditor")]

#if GODOT_STATIC
// AOT compiles P/Invokes with struct parameters only without runtime marshalling.
[assembly: DisableRuntimeMarshalling]
#endif
