export const getEventsForEmployee = (currentDate: Date, events: any[], employeeId: string, days: any[]) => {
    return days.map((day) => {
      const date = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        day.date
      )
      const dateStr = date.toLocaleDateString("en-GB").split("/").join("-") // Format date as 'dd-mm-yyyy'
      return (
        events.find(
          (event) => event.employeeId === employeeId && event.date === dateStr
        ) || null
      )
    })
  }

  export const getDays = (currentDate: Date, weekdays: string[], today:Date) => {
    const days = []
    for (let i = 0; i < 5; i++) {
      const date = new Date(currentDate)
      date.setDate(currentDate.getDate() + i)
      if (date.getMonth() === currentDate.getMonth()) {
        days.push({
          weekday: weekdays[date.getDay()],
          date: date.getDate(),
          isToday: date.toDateString() === today.toDateString(),
        })
      } else {
        days.push({
          weekday: "",
          date: "",
          isToday: false,
        })
      }
    }
    return days
  }