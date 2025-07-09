import { ColorKeys } from "./Color"

export interface Event {
    _id: string
    employeeId: string
    color?: ColorKeys
    description: string
    startTime: string
    endTime: string
    date: string
  }