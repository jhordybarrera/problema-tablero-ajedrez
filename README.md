# [La leyenda del tablero de ajedrez y los granos de trigo](https://matematicascercanas.com/2014/03/10/la-leyenda-del-tablero-de-ajedrez-y-los-granos-de-trigo/)

## Un grano de trigo por la primera casilla del tablero del ajedrez, por cada casilla doble cantidad que por la precedente.

<img src="https://i0.wp.com/matematicascercanas.com/wp-content/uploads/2014/03/granos1.jpg?resize=282%2C280&ssl=1" alt="Tablero de ajedrez" style="transform: rotateX(180deg);"/>

### Ejercicio: calcular el total en cada casilla y conocer el total acumulado hasta cada una de ellas.

<details>
<summary><strong>El total de granos de trigo en todo el tablero es...</strong></summary>
<code>Dieciocho trillones cuatrocientos cuarenta y seis mil setecientos cuarenta y cuatro billones setenta y tres mil setecientos nueve millones quinientos cincuenta y un mil seiscientos quince.</code>
</details>





[Resultado](https://jhordybarrera.github.io/problema-tablero-ajedrez/)

## Aplicación interactiva

Selecciona cualquiera de las 64 casillas para consultar su posición, el valor
individual y el acumulado hasta esa posición. La gráfica sincroniza la
selección con el crecimiento de los valores individuales; utiliza una escala
logarítmica en base 2 para representar con claridad el rango completo.

Los cálculos usan `BigInt`:

- Valor en la casilla `n`: `C(n) = 2^(n-1)`.
- Total acumulado hasta la casilla `n`: `T(n) = 2^n - 1`.

El tablero inicia con la casilla 10 seleccionada como ejemplo. La casilla 64
contiene `2^63` y su acumulado es `2^64 - 1`.
