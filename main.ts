let GROUP = 1
let LEFT_MOTOR = MotionBitMotorChannel.M1
let RIGHT_MOTOR = MotionBitMotorChannel.M3
let LEFT_INVERT = false
let RIGHT_INVERT = false
let MAX_INPUT = 255
let DEADZONE = 20
let MIN_POWER = 80
let MAX_POWER = 255
let TIMEOUT_MS = 400
let left_cmd = 0
let right_cmd = 0
let last_rx = 0
function to_power(cmd: number): number {
    let a = Math.abs(cmd)
    if (a < DEADZONE) {
        return 0
    }
    
    a = Math.min(a, MAX_INPUT)
    return MIN_POWER + (a - DEADZONE) * (MAX_POWER - MIN_POWER) / (MAX_INPUT - DEADZONE)
}

function run(channel: number, cmd: number, invert: boolean) {
    let p = Math.round(to_power(cmd))
    if (p == 0) {
        motionbit.brakeMotor(channel)
        return
    }
    
    let fwd = cmd > 0
    if (invert) {
        fwd = !fwd
    }
    
    if (fwd) {
        motionbit.runMotor(channel, MotionBitMotorDirection.Forward, p)
    } else {
        motionbit.runMotor(channel, MotionBitMotorDirection.Backward, p)
    }
    
}

function drive(l: number, r: number) {
    run(LEFT_MOTOR, l, LEFT_INVERT)
    run(RIGHT_MOTOR, r, RIGHT_INVERT)
}

function forward(s: number = 200) {
    drive(s, s)
}

function reverse(s: number = 200) {
    drive(-s, -s)
}

function left(s: number = 200) {
    drive(-s, s)
}

function right(s: number = 200) {
    drive(s, -s)
}

function stop() {
    motionbit.brakeMotor(LEFT_MOTOR)
    motionbit.brakeMotor(RIGHT_MOTOR)
}

radio.onReceivedValue(function on_received_value(name: string, value: number) {
    
    if (name == "L") {
        left_cmd = value
    } else if (name == "R") {
        right_cmd = value
    }
    
    last_rx = input.runningTime()
})
radio.setGroup(GROUP)
last_rx = input.runningTime()
basic.showIcon(IconNames.Square)
basic.forever(function on_forever() {
    if (input.runningTime() - last_rx > TIMEOUT_MS) {
        stop()
    } else {
        drive(left_cmd, right_cmd)
    }
    
    basic.pause(20)
})
