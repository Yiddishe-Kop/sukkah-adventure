// Shared by ordinary landings and the crouch on returning to dry ground.
export const landingDuration=.122

// Distance travelled per full cycle, in world units. The foot solver uses
// the same lengths as the fixed-step controller.
export function strideLength(sprint){
 return sprint?3.29:2.76
}
