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
import { getUploadApiUrl } from "@/lib/uploadUrl";

const SliderComponent = () => {
  const [slider, setSlider] = useState<Slider[]>([]);
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);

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
                <CarouselItem
                  key={page._id}
                  className="w-full flex flex-col h-[calc(100vh-200px)]"
                >
                  <div className="flex mb-5 justify-end shrink-0">
                    <div className="flex gap-3">
                      <EditPageDialog fetchSlider={fetchSlider} page={page} />
                      <DeletePageDialog
                        fetchSlider={fetchSlider}
                        id={page._id}
                      />
                    </div>
                  </div>
                  <div
                    className={`bg-gradient-to-r ${page.color} w-full flex-1 min-h-0 flex flex-col xl:flex-row select-none overflow-hidden rounded-lg`}
                  >
                    {/* Text container */}
                    <div className="flex flex-col items-center justify-center gap-4 2xl:gap-8 text-center px-4 py-8 xl:w-1/2 xl:shrink-0">
                      <h2 className="text-xl lg:text-3xl 2xl:text-5xl">
                        {page.description}
                      </h2>
                      <h1 className="text-4xl lg:text-5xl 2xl:text-7xl font-semibold">
                        {page.title}
                      </h1>
                      <div className="rounded-md bg-black text-white py-3 px-4">
                        {page.buttonText}
                      </div>
                    </div>
                    {/* Image container */}
                    {page.image && (
                      <div className="relative flex flex-1 min-h-[280px] items-center justify-center xl:min-h-0 xl:w-1/2">
                        <Image
                          src={getUploadApiUrl(
                            `/api/uploads/sliders/${page.image}`
                          )}
                          alt={page.title}
                          fill
                          sizes="(max-width: 1280px) 100vw, 50vw"
                          className="object-contain object-center p-4 xl:p-8"
                          unoptimized
                        />
                      </div>
                    )}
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
