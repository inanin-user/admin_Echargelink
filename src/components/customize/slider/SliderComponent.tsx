"use client";
import PageComponent from "@/components/PageComponent";
import React, { useEffect, useState } from "react";
import AddPageDialog from "./AddPageDialog";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";
import { Slider } from "../../../../types/slider";
import { TfiLayoutSliderAlt } from "react-icons/tfi";
import DeletePageDialog from "./DeletePageDialog";
import EditPageDialog from "./EditPageDialog";

const SliderComponent = () => {
  const [slider, setSlider] = useState<Slider[]>([]);
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);

  console.log(slider);
  useEffect(() => {
    fetchSlider();
  }, []);

  const fetchSlider = async () => {
    try {
      const response = await fetch("/api/slider");

      if (response.ok) {
        const data = await response.json();
        setSlider(data);
      } else {
        const result = await response.json();
        toast({
          title: "Error",
          description: result.error,
          variant: "destructive",
        });
      }
    } catch (err) {
      console.error("Error fetching slider:", err);
      toast({
        title: "Error",
        description: "Failed to load slider. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <PageComponent
      title="Slider"
      button={<AddPageDialog fetchSlider={fetchSlider} />}
    >
      <div className="px-8 mt-10">
        <Carousel>
          <CarouselContent className="h-[calc(100vh-200px)]">
            {isLoading ? (
              <div className="w-full h-full items-center justify-center flex">
                <div className="loader"></div>
              </div>
            ) : slider.length > 0 ? (
              slider.map((page) => (
                <CarouselItem key={page._id} className="w-full">
                  <div className="flex mb-5 justify-end">
                    <div className="flex gap-3">
                      <EditPageDialog fetchSlider={fetchSlider} page={page} />
                      <DeletePageDialog
                        fetchSlider={fetchSlider}
                        id={page._id}
                      />
                    </div>
                  </div>
                  <div
                    className={`bg-gradient-to-r ${page.color} w-full h-full flex flex-col gap-16 xl:flex-row select-none`}
                  >
                    {/* Text container */}
                    <div className="h-1/2 xl:w-1/2 xl:h-full flex flex-col items-center justify-center gap-8 2xl:gap-12 text-center">
                      <h2 className="text-xl lg:text-3xl 2xl:text-5xl">
                        {page.description}
                      </h2>
                      <h1 className="text-5xl lg:text-6xl 2xl:text-8xl font-semibold">
                        {page.title}
                      </h1>
                      <div className="rounded-md bg-black text-white py-3 px-4">
                        {page.buttonText}
                      </div>
                    </div>
                    {/* Image container */}
                    <div className="relative h-1/2 xl:h-full xl:w-1/2">
                      <Image
                        src={`${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/uploads/sliders/${page.image}`}
                        alt=""
                        fill
                        sizes="100%"
                        className="object-cover"
                      />
                    </div>
                  </div>
                </CarouselItem>
              ))
            ) : (
              <div className="w-full h-full items-center justify-center flex">
                <div className="flex gap-3 items-center">
                  <TfiLayoutSliderAlt className="text-4xl mt-1" />
                  <span className="text-2xl">Add a new page</span>
                </div>
              </div>
            )}
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />
        </Carousel>
      </div>
    </PageComponent>
  );
};

export default SliderComponent;
