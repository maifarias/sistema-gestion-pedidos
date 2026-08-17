package com.printeando3d.gestion_pedidos.model;

import jakarta.persistence.*;
import lombok.Data;
import com.fasterxml.jackson.annotation.JsonProperty; // Importante añadir este import


@Entity
@Table(name = "filamentos") // Nombre de la tabla en la base de datos

public class Filamento {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @JsonProperty("id") // Esto fuerza a que aparezca en el JSON
    private Long id;

    private String marca;
    private String tipo;
    private String color;
    private double costoPorKg;
    private double gramosDisponibles;

    public Filamento() {}

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getMarca() {
        return marca;
    }

    public void setMarca(String marca) {
        this.marca = marca;
    }

    public String getTipo() {
        return tipo;
    }

    public void setTipo(String tipo) {
        this.tipo = tipo;
    }

    public String getColor() {
        return color;
    }

    public void setColor(String color) {
        this.color = color;
    }

    public double getCostoPorKg() {
        return costoPorKg;
    }

    public void setCostoPorKg(double costoPorKg) {
        this.costoPorKg = costoPorKg;
    }

    public double getGramosDisponibles() {
        return gramosDisponibles;
    }

    public void setGramosDisponibles(double gramosDisponibles) {
        this.gramosDisponibles = gramosDisponibles;
    }
}
