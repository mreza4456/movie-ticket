 import PageTittle from "@/components/ui/page-tittle";
import React from "react";
import MovieForm from "../_components/movie-form";
 
 
 function AddMoviesPage(){
     return(
        <div>

            <PageTittle tittle="Movies"/>
           <MovieForm formType="add"/>
        </div>
     )
 }
 export default AddMoviesPage;