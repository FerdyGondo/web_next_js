const TARGET = [
  { target: 250, current: 250 },
  { target: 500, current: 250 },
  { target: 750, current: 500 },
  { target: 1000, current: 750 },
  { target: 1500, current: 1000 },
  { target: 2000, current: 1500 },
  { target: 2500, current: 2000 },
  { target: 3000, current: 2500 },
  { target: 3500, current: 3000 },
  { target: 4000, current: 3500 },
  { target: 4500, current: 4000 },
  { target: 5000, current: 4500 },
  { target: 6000, current: 5000 },
  { target: 7000, current: 6000 },
  { target: 8000, current: 7000 },
  { target: 9000, current: 8000 },
  { target: 10000, current: 9000 },
  { target: 11000, current: 10000 },
  { target: 12000, current: 11000 },
  { target: 13000, current: 12000 },
  { target: 14000, current: 13000 },
  { target: 15000, current: 14000 },
  { target: 16000, current: 15000 },
  { target: 17000, current: 16000 },
  { target: 18000, current: 17000 },
  { target: 19000, current: 18000 },
  { target: 20000, current: 19000 },
  { target: 21000, current: 20000 },
  { target: 22000, current: 21000 },
  { target: 23000, current: 22000 },
  { target: 24000, current: 23000 },
  { target: 25000, current: 24000 },
  { target: 26000, current: 25000 },
  { target: 27000, current: 26000 },
  { target: 28000, current: 27000 },
  { target: 29000, current: 28000 },
  { target: 30000, current: 29000 },
]

// remain = target - amount_spent
// percent = (amount_spent - current)/(target - current) * 100
export const getTarget = (amount_spent: number = 0) => {
  console.log("lib->getTarget")
  let targetAmount =
    amount_spent > 30000
      ? { target: 30000, current: 0, remain: 0, percent: 100 }
      : (TARGET.find(({ target }) => target > amount_spent) as {
          target: number
          current: number
          remain: 0
          percent: 100
        })

  let remain = 0
  let percent = 100
  if (amount_spent > 30000) {
    // do nothing
  } else if (amount_spent < 250) {
    remain = Number(((250 * 100 - amount_spent * 100) / 100).toFixed(2))
    const p = ((amount_spent / 250) * 100) as number
    percent = Number(p.toFixed(2))
  } else {
    remain = Number(
      ((targetAmount.target * 100 - amount_spent * 100) / 100).toFixed(2),
    )
    const p = ((amount_spent / targetAmount.target) * 100) as number
    percent = Number(p.toFixed(2))
  }

  console.log("==========================")
  console.log(remain)
  targetAmount = { ...targetAmount, remain: remain, percent: percent }

  console.log(targetAmount)
  return targetAmount
}

export const getUserType = (
  user_type: number,
  royal: boolean,
  is_svip: boolean,
) => {
  console.log("lib->getUserType")
  console.log(`${user_type} : ${royal} : ${is_svip}`)
  let usertype = "promo208"
  if (user_type === 206) {
    usertype = royal
      ? is_svip
        ? "royalsvip206"
        : "royalvip206"
      : is_svip
        ? "svip206"
        : "vip206"
  }

  if (user_type === 205) {
    usertype = royal ? "royal205" : "regular205"
  }

  if (user_type === 215 || user_type === 220) {
    usertype = `admin${user_type}`
  }

  console.log(usertype)
  return usertype
}
