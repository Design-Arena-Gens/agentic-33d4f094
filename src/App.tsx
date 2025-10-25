import { useState, useEffect } from 'react'
import './App.css'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Wand2, Zap, Shield, Heart, Sparkles, Flame, Snowflake, Wind } from 'lucide-react'

type House = 'Gryffindor' | 'Slytherin' | 'Ravenclaw' | 'Hufflepuff' | null

type Spell = {
  name: string
  damage: number
  type: 'attack' | 'defense' | 'heal'
  icon: any
  color: string
  description: string
}

type Enemy = {
  name: string
  health: number
  maxHealth: number
  spells: Spell[]
}

const spells: Spell[] = [
  { name: 'Expelliarmus', damage: 15, type: 'attack', icon: Wand2, color: 'text-red-500', description: 'Disarming charm' },
  { name: 'Stupefy', damage: 20, type: 'attack', icon: Zap, color: 'text-yellow-500', description: 'Stunning spell' },
  { name: 'Incendio', damage: 25, type: 'attack', icon: Flame, color: 'text-orange-500', description: 'Fire spell' },
  { name: 'Glacius', damage: 18, type: 'attack', icon: Snowflake, color: 'text-blue-500', description: 'Freezing charm' },
  { name: 'Protego', damage: 10, type: 'defense', icon: Shield, color: 'text-blue-400', description: 'Shield charm' },
  { name: 'Episkey', damage: 20, type: 'heal', icon: Heart, color: 'text-green-500', description: 'Healing spell' },
  { name: 'Ventus', damage: 22, type: 'attack', icon: Wind, color: 'text-cyan-500', description: 'Wind spell' },
  { name: 'Lumos Maxima', damage: 30, type: 'attack', icon: Sparkles, color: 'text-yellow-300', description: 'Powerful light spell' },
]

const enemies: Enemy[] = [
  { name: 'Death Eater', health: 80, maxHealth: 80, spells: [spells[0], spells[1], spells[2]] },
  { name: 'Dementor', health: 100, maxHealth: 100, spells: [spells[1], spells[3], spells[6]] },
  { name: 'Dark Wizard', health: 120, maxHealth: 120, spells: [spells[2], spells[3], spells[7]] },
  { name: 'Basilisk', health: 150, maxHealth: 150, spells: [spells[1], spells[2], spells[6], spells[7]] },
  { name: 'Voldemort', health: 200, maxHealth: 200, spells: [spells[1], spells[2], spells[3], spells[7]] },
]

function App() {
  const [gameState, setGameState] = useState<'start' | 'house-selection' | 'battle' | 'victory' | 'defeat'>('start')
  const [selectedHouse, setSelectedHouse] = useState<House>(null)
  const [playerHealth, setPlayerHealth] = useState(100)
  const [playerMaxHealth] = useState(100)
  const [playerMana, setPlayerMana] = useState(100)
  const [currentEnemy, setCurrentEnemy] = useState<Enemy | null>(null)
  const [enemyHealth, setEnemyHealth] = useState(0)
  const [battleLog, setBattleLog] = useState<string[]>([])
  const [playerDefense, setPlayerDefense] = useState(0)
  const [enemyDefense, setEnemyDefense] = useState(0)
  const [level, setLevel] = useState(1)
  const [score, setScore] = useState(0)
  const [isPlayerTurn, setIsPlayerTurn] = useState(true)
  const [castingSpell, setCastingSpell] = useState<string | null>(null)

  const houseColors = {
    Gryffindor: 'from-red-900 to-yellow-700',
    Slytherin: 'from-green-900 to-gray-700',
    Ravenclaw: 'from-blue-900 to-gray-700',
    Hufflepuff: 'from-yellow-700 to-gray-800',
  }

  useEffect(() => {
    if (gameState === 'battle' && !isPlayerTurn && currentEnemy && enemyHealth > 0) {
      const timer = setTimeout(() => {
        enemyTurn()
      }, 1500)
      return () => clearTimeout(timer)
    }
  }, [isPlayerTurn, gameState, enemyHealth])

  const startGame = () => {
    setGameState('house-selection')
  }

  const selectHouse = (house: House) => {
    setSelectedHouse(house)
    startBattle()
  }

  const startBattle = () => {
    const enemy = enemies[Math.min(level - 1, enemies.length - 1)]
    setCurrentEnemy({ ...enemy })
    setEnemyHealth(enemy.maxHealth)
    setPlayerHealth(100)
    setPlayerMana(100)
    setPlayerDefense(0)
    setEnemyDefense(0)
    setBattleLog([`A wild ${enemy.name} appears!`])
    setGameState('battle')
    setIsPlayerTurn(true)
  }

  const castSpell = (spell: Spell) => {
    if (!isPlayerTurn || !currentEnemy) return

    const manaCost = spell.damage
    if (playerMana < manaCost) {
      addLog('Not enough mana!')
      return
    }

    setCastingSpell(spell.name)
    setPlayerMana(prev => prev - manaCost)

    setTimeout(() => {
      if (spell.type === 'attack') {
        const damage = Math.max(spell.damage - enemyDefense, 5)
        setEnemyHealth(prev => Math.max(0, prev - damage))
        addLog(`You cast ${spell.name}! Dealt ${damage} damage!`)
        setEnemyDefense(0)
      } else if (spell.type === 'defense') {
        setPlayerDefense(spell.damage)
        addLog(`You cast ${spell.name}! Defense increased!`)
      } else if (spell.type === 'heal') {
        const healAmount = spell.damage
        setPlayerHealth(prev => Math.min(playerMaxHealth, prev + healAmount))
        addLog(`You cast ${spell.name}! Restored ${healAmount} HP!`)
      }

      setCastingSpell(null)
      setIsPlayerTurn(false)
    }, 800)
  }

  const enemyTurn = () => {
    if (!currentEnemy || enemyHealth <= 0) return

    setTimeout(() => {
      const enemySpell = currentEnemy.spells[Math.floor(Math.random() * currentEnemy.spells.length)]
      
      if (enemySpell.type === 'attack') {
        const damage = Math.max(enemySpell.damage - playerDefense, 5)
        setPlayerHealth(prev => {
          const newHealth = Math.max(0, prev - damage)
          if (newHealth <= 0) {
            setGameState('defeat')
          }
          return newHealth
        })
        addLog(`${currentEnemy.name} cast ${enemySpell.name}! You took ${damage} damage!`)
        setPlayerDefense(0)
      } else if (enemySpell.type === 'defense') {
        setEnemyDefense(enemySpell.damage)
        addLog(`${currentEnemy.name} cast ${enemySpell.name}! Defense increased!`)
      }

      setIsPlayerTurn(true)
    }, 500)
  }

  useEffect(() => {
    if (enemyHealth <= 0 && currentEnemy && gameState === 'battle') {
      setTimeout(() => {
        setScore(prev => prev + level * 100)
        setLevel(prev => prev + 1)
        addLog(`Victory! ${currentEnemy.name} defeated!`)
        
        if (level >= 5) {
          setGameState('victory')
        } else {
          setTimeout(() => {
            startBattle()
          }, 2000)
        }
      }, 500)
    }
  }, [enemyHealth])

  const addLog = (message: string) => {
    setBattleLog(prev => [...prev.slice(-4), message])
  }

  const restartGame = () => {
    setGameState('start')
    setSelectedHouse(null)
    setPlayerHealth(100)
    setPlayerMana(100)
    setCurrentEnemy(null)
    setEnemyHealth(0)
    setBattleLog([])
    setPlayerDefense(0)
    setEnemyDefense(0)
    setLevel(1)
    setScore(0)
    setIsPlayerTurn(true)
  }

  return (
    <div className={`min-h-screen bg-gradient-to-br ${selectedHouse ? houseColors[selectedHouse] : 'from-purple-900 via-indigo-900 to-blue-900'} text-white`}>
      <div className="container mx-auto px-4 py-8">
        {gameState === 'start' && (
          <div className="flex flex-col items-center justify-center min-h-screen">
            <div className="text-center space-y-8">
              <h1 className="text-6xl font-bold mb-4 animate-pulse">
                <Wand2 className="inline-block mr-4" size={64} />
                Wizard's Duel
              </h1>
              <p className="text-2xl mb-8">Master the magical arts and defeat dark forces</p>
              <Button 
                onClick={startGame} 
                size="lg" 
                className="text-xl px-8 py-6 bg-yellow-600 hover:bg-yellow-700"
              >
                <Sparkles className="mr-2" />
                Begin Your Journey
              </Button>
            </div>
          </div>
        )}

        {gameState === 'house-selection' && (
          <div className="flex flex-col items-center justify-center min-h-screen">
            <h2 className="text-4xl font-bold mb-8">Choose Your House</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
              {(['Gryffindor', 'Slytherin', 'Ravenclaw', 'Hufflepuff'] as House[]).map((house) => (
                <Card 
                  key={house} 
                  className="cursor-pointer hover:scale-105 transition-transform bg-gray-800 border-2 border-gray-700 hover:border-yellow-500"
                  onClick={() => selectHouse(house)}
                >
                  <CardHeader>
                    <CardTitle className="text-2xl text-white">{house}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className={`h-32 rounded-lg bg-gradient-to-br ${houseColors[house!]}`}></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {gameState === 'battle' && currentEnemy && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <Badge variant="outline" className="text-lg px-4 py-2">
                  Level {level}
                </Badge>
                <Badge variant="outline" className="text-lg px-4 py-2 ml-2">
                  Score: {score}
                </Badge>
              </div>
              <h2 className="text-3xl font-bold">{selectedHouse} Wizard</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="bg-gray-800 border-2 border-red-500">
                <CardHeader>
                  <CardTitle className="text-2xl text-white flex items-center justify-between">
                    <span>{currentEnemy.name}</span>
                    <Wand2 className="text-red-500" />
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex justify-between mb-2">
                      <span>Health</span>
                      <span>{enemyHealth}/{currentEnemy.maxHealth}</span>
                    </div>
                    <Progress value={(enemyHealth / currentEnemy.maxHealth) * 100} className="h-4" />
                  </div>
                  {enemyDefense > 0 && (
                    <Badge variant="outline" className="text-blue-400">
                      <Shield className="mr-1" size={16} />
                      Defense: {enemyDefense}
                    </Badge>
                  )}
                </CardContent>
              </Card>

              <Card className="bg-gray-800 border-2 border-green-500">
                <CardHeader>
                  <CardTitle className="text-2xl text-white flex items-center justify-between">
                    <span>You</span>
                    <Sparkles className="text-green-500" />
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex justify-between mb-2">
                      <span>Health</span>
                      <span>{playerHealth}/{playerMaxHealth}</span>
                    </div>
                    <Progress value={(playerHealth / playerMaxHealth) * 100} className="h-4" />
                  </div>
                  <div>
                    <div className="flex justify-between mb-2">
                      <span>Mana</span>
                      <span>{playerMana}/100</span>
                    </div>
                    <Progress value={playerMana} className="h-4 bg-blue-900" />
                  </div>
                  {playerDefense > 0 && (
                    <Badge variant="outline" className="text-blue-400">
                      <Shield className="mr-1" size={16} />
                      Defense: {playerDefense}
                    </Badge>
                  )}
                </CardContent>
              </Card>
            </div>

            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white">Battle Log</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 h-32 overflow-y-auto">
                  {battleLog.map((log, index) => (
                    <p key={index} className="text-sm text-gray-300">{log}</p>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center justify-between">
                  <span>Your Spells</span>
                  {!isPlayerTurn && <Badge variant="outline">Enemy's Turn...</Badge>}
                  {castingSpell && <Badge variant="outline" className="animate-pulse">Casting {castingSpell}...</Badge>}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {spells.map((spell) => {
                    const Icon = spell.icon
                    const canCast = playerMana >= spell.damage && isPlayerTurn
                    return (
                      <Button
                        key={spell.name}
                        onClick={() => castSpell(spell)}
                        disabled={!canCast}
                        className={`flex flex-col items-center p-4 h-auto ${canCast ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-900 opacity-50'}`}
                      >
                        <Icon className={`${spell.color} mb-2`} size={32} />
                        <span className="text-sm font-bold">{spell.name}</span>
                        <span className="text-xs text-gray-400">{spell.description}</span>
                        <span className="text-xs text-blue-400 mt-1">Mana: {spell.damage}</span>
                      </Button>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {gameState === 'victory' && (
          <div className="flex flex-col items-center justify-center min-h-screen">
            <div className="text-center space-y-8">
              <Sparkles className="mx-auto animate-bounce" size={96} />
              <h1 className="text-6xl font-bold">Victory!</h1>
              <p className="text-3xl">You have defeated all dark forces!</p>
              <p className="text-2xl">Final Score: {score}</p>
              <Button 
                onClick={restartGame} 
                size="lg" 
                className="text-xl px-8 py-6 bg-yellow-600 hover:bg-yellow-700"
              >
                Play Again
              </Button>
            </div>
          </div>
        )}

        {gameState === 'defeat' && (
          <div className="flex flex-col items-center justify-center min-h-screen">
            <div className="text-center space-y-8">
              <Wand2 className="mx-auto" size={96} />
              <h1 className="text-6xl font-bold">Defeated</h1>
              <p className="text-3xl">The dark forces were too powerful...</p>
              <p className="text-2xl">Score: {score}</p>
              <p className="text-xl">Level Reached: {level}</p>
              <Button 
                onClick={restartGame} 
                size="lg" 
                className="text-xl px-8 py-6 bg-yellow-600 hover:bg-yellow-700"
              >
                Try Again
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default App
